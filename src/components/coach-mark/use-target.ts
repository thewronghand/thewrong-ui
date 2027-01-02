import { useEffect, useReducer, useRef, useSyncExternalStore, type RefObject } from "react";

export type CoachTarget = HTMLElement | null | RefObject<HTMLElement | null>;

const resolveTarget = (target: CoachTarget) => (target && "current" in target ? target.current : target);

/** 강조할 요소. ref는 그릴 때마다 다시 읽는다. */
export function useTarget(target: CoachTarget): HTMLElement | null {
  const [, rerender] = useReducer((count: number) => count + 1, 0);
  const element = resolveTarget(target);
  // 함께 그려지는 요소의 ref는 화면에 붙은 뒤에야 채워진다.
  useEffect(() => {
    if (resolveTarget(target) !== element) rerender();
  });
  return element;
}

const MODAL = '[role="dialog"][aria-modal="true"]';
const FLOATING_PORTAL = "[data-floating-ui-portal]";

/** 떠 있는 레이어 안의 요소인지. */
export const isInFloatingLayer = (target: HTMLElement) => target.closest(FLOATING_PORTAL) !== null;

/** 사라졌거나, 닫히는 것 안에 있거나, 뒤에 열린 모달에 덮여 누를 수 없는지. */
function isUnreachable(target: HTMLElement): boolean {
  if (!target.isConnected || target.closest("[data-closing]")) return true;
  const layer = target.closest(MODAL) ?? target.closest(FLOATING_PORTAL) ?? target;
  return [...document.querySelectorAll<HTMLElement>(MODAL)].some(
    (modal) => !modal.contains(target) && modal.getClientRects().length > 0 && Boolean(layer.compareDocumentPosition(modal) & Node.DOCUMENT_POSITION_FOLLOWING),
  );
}

function subscribeToDocument(listener: () => void) {
  const observer = new MutationObserver(listener);
  observer.observe(document.body, { childList: true, subtree: true, attributeFilter: ["data-closing"] });
  return () => observer.disconnect();
}
const subscribeToNothing = () => () => {};

/** 대상이 사라지거나 모달에 덮였는지. 자리로는 알 수 없어 문서를 지켜본다. */
export function useUnreachable(target: HTMLElement | null): boolean {
  return useSyncExternalStore(
    target ? subscribeToDocument : subscribeToNothing,
    () => target !== null && isUnreachable(target),
    () => false,
  );
}

/** 열리거나 대상이 바뀌었을 때 대상이 온전히 보이지 않으면 보이는 곳으로 한 번 스크롤한다. */
export function useScrollIntoView(target: HTMLElement | null, isReachable: boolean) {
  const doneFor = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!target) doneFor.current = null;
    if (!target || !isReachable || doneFor.current === target) return;
    // 모든 스크롤 영역이 자른 것까지 브라우저가 센다.
    const observer = new IntersectionObserver(([entry]) => {
      observer.disconnect();
      doneFor.current = target;
      if (entry.intersectionRatio >= 0.99) return;
      const isReduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      // 가운데에 두어야 말풍선이 놓일 자리도 난다.
      target.scrollIntoView({ block: "center", inline: "nearest", behavior: isReduced ? "auto" : "smooth" });
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [target, isReachable]);
}
