import { useCallback, useLayoutEffect, useRef, useState } from "react";

/**
 * 닫힌 뒤에도 닫는 애니메이션이 끝날 때까지 요소를 남긴다. 움직임은 CSS(`ui-motion-*`)가 정한다.
 *
 * - `ref`를 붙인 요소는 닫히는 동안 `data-closing`과 `inert`가 되어 눌리거나 포커스되지 않는다.
 * - 애니메이션이 없으면(움직임 감소 설정 포함) 바로 사라진다.
 */
export function usePresence(isOpen: boolean) {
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
    node.inert = true;
    node.setAttribute("data-closing", "");
    let isCancelled = false;
    // 스피너처럼 끝나지 않는 애니메이션은 기다리지 않는다.
    const running = (node.getAnimations?.({ subtree: true }) ?? []).filter(
      (animation) => Number.isFinite(animation.effect?.getComputedTiming().endTime),
    );
    if (running.length === 0) setIsLingering(false);
    else
      void Promise.allSettled(running.map((animation) => animation.finished)).then(() => {
        if (!isCancelled) setIsLingering(false);
      });
    return () => {
      isCancelled = true;
      // 닫히는 도중에 다시 열면 되돌린다.
      node.inert = false;
      node.removeAttribute("data-closing");
    };
  }, [isOpen, isLingering]);

  const ref = useCallback((node: HTMLElement | null) => {
    nodeRef.current = node;
  }, []);
  return { isMounted: isOpen || isLingering, ref };
}
