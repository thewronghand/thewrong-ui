import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

interface LeavingOptions {
  /** false면 닫히는 동안에도 누름을 받는다. 뒤의 화면이 잘못 눌리지 않게 막는 배경에 쓴다. @default true */
  isInert?: boolean;
}

/**
 * 요소에 `data-closing`과 `inert`를 붙이고, 그래서 시작한 애니메이션이 모두 끝나면 `onEnd`를 부른다.
 * 돌려준 함수는 기다리기를 그만두고 붙인 것을 뗀다.
 */
export function startLeaving(node: HTMLElement, onEnd: () => void, { isInert = true }: LeavingOptions = {}): () => void {
  const animations = () => node.getAnimations?.({ subtree: true }) ?? [];
  // 항목의 색이 바뀌거나 패널이 나타나던 중이었을 뿐이면 닫는 움직임이 아니다. 배경처럼 이미 닫히기 시작한 안쪽은 센다.
  const leftover = new Set(
    animations().filter((animation) => !(animation.effect as KeyframeEffect | null)?.target?.closest("[data-closing]")),
  );
  if (isInert) node.inert = true;
  node.setAttribute("data-closing", "");
  let isCancelled = false;
  // 움직임 줄이기를 켰으면 테마가 넣은 움직임이 무엇이든 기다리지 않는다.
  const isReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  // 스피너처럼 끝나지 않는 애니메이션은 기다리지 않는다.
  const running = isReduced ? [] : animations().filter(
    (animation) => !leftover.has(animation) && Number.isFinite(animation.effect?.getComputedTiming().endTime),
  );
  // 끝난 모습을 붙들지 않는(`forwards`가 없는) 움직임은 끝나자마자 원래 모습으로 돌아와, 지워지기 전에 한 장면 다시 보인다.
  // 전환은 끝난 값에 머무르므로 두고 본다. 붙들면 도중에 다시 열어도 닫힌 값이 남는다.
  for (const animation of running) {
    if ("transitionProperty" in animation) continue;
    const isHeldBefore = ["backwards", "both"].includes(animation.effect?.getTiming().fill ?? "");
    animation.effect?.updateTiming({ fill: isHeldBefore ? "both" : "forwards" });
  }
  if (running.length === 0) onEnd();
  else
    // 끝난 뒤 다음 장면이 그려지기 전에 알린다.
    void Promise.allSettled(running.map((animation) => animation.finished)).then(() => {
      if (!isCancelled) flushSync(onEnd);
    });
  return () => {
    isCancelled = true;
    if (isInert) node.inert = false;
    node.removeAttribute("data-closing");
  };
}

/**
 * 닫힌 뒤에도 닫는 애니메이션이 끝날 때까지 요소를 남긴다. 움직임은 CSS(`ui-motion-*`)가 정한다.
 *
 * - `ref`를 붙인 요소는 닫히는 동안 `data-closing`과 `inert`가 되어 눌리거나 포커스되지 않는다.
 * - 애니메이션이 없으면(움직임 감소 설정 포함) 바로 사라진다. 열려 있을 때 시작한 전환이 남아 있어도 기다리지 않는다.
 */
export function usePresence(isOpen: boolean, { isInert = true }: LeavingOptions = {}) {
  const [isLingering, setIsLingering] = useState(isOpen);
  const nodeRef = useRef<HTMLElement | null>(null);
  if (isOpen && !isLingering) setIsLingering(true);

  useLayoutEffect(() => {
    const node = nodeRef.current;
    if (isOpen || !isLingering) return;
    if (!node) {
      setIsLingering(false);
      return;
    }
    // 닫히는 도중에 다시 열면 되돌린다.
    return startLeaving(node, () => setIsLingering(false), { isInert });
  }, [isOpen, isLingering, isInert]);

  const ref = useCallback((node: HTMLElement | null) => {
    nodeRef.current = node;
  }, []);
  return { isMounted: isOpen || isLingering, ref };
}

/**
 * 닫히는 동안 보일 내용을 닫기 직전 그대로 둔다. 닫으면서 비우는 검색어나 짚은 항목이 사라지는 패널에 비치지 않는다.
 * 돌려준 함수로 내용을 감싼다. 닫힌 뒤에는 새로 그리지 않고 열려 있을 때 마지막으로 그린 것을 준다.
 */
export function useLastOpenContent(isOpen: boolean) {
  const contentRef = useRef<ReactNode>(null);
  return (render: () => ReactNode) => {
    if (isOpen) contentRef.current = render();
    return contentRef.current;
  };
}
