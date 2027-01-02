import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

import { FLOATING_PORTAL, MODAL_DIALOG } from "@/hooks/focus-trap/floating-layers";

export type CoachTarget = HTMLElement | null | RefObject<HTMLElement | null>;

const isRef = (target: CoachTarget) => target !== null && "current" in target;

/**
 * 강조할 요소. ref는 그린 뒤에 읽어 상태로 옮긴다. 함께 그려지는 요소의 ref는 그때에야 모두 채워진다.
 * 그리는 도중에 읽으면 안 된다. 상태가 바뀌지 않은 그리기를 React가 버릴 때 effect의 의존성만 새 요소로 남아, 그 effect가 다시 돌지 않는다.
 */
export function useTarget(target: CoachTarget): HTMLElement | null {
  const [found, setFound] = useState<HTMLElement | null>(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- ref가 가리키는 요소가 바뀐 것은 다시 그려질 때마다 보아야 안다.
  useEffect(() => setFound(isRef(target) ? target.current : null));
  return isRef(target) ? found : target;
}

const SUB_VIEW = '[data-ui="modal-sub-view"]';
/** 배경이 있는 액션 토스트. DOM의 순서와 상관없이 늘 맨 위에 뜬다. */
const BLOCKING_TOAST = '[data-ui-action-toast][aria-modal="true"]';

/** 팝오버처럼 떠 있는 패널 안의 요소인지. */
export const isInFloatingPanel = (target: HTMLElement) => target.closest(FLOATING_PORTAL) !== null;

/** 서브뷰가 덮은 영역. 드로어처럼 열리는 서브뷰는 배경과 함께 감싼 요소가 덮는다. */
function getCoveredArea(view: HTMLElement): Element | null {
  const wrapper = view.parentElement;
  const cover = wrapper?.querySelector(':scope > [data-ui="modal-sub-view-backdrop"]') ? wrapper : view;
  return cover.offsetParent;
}

/** 대상이 든 층보다 위에서 화면이나 모달의 본문을 덮는 것이 열려 있는지. */
function isCovered(target: HTMLElement): boolean {
  const layer = target.closest(MODAL_DIALOG) ?? target.closest(FLOATING_PORTAL) ?? target;
  const isAbove = (cover: HTMLElement) => {
    if (cover.matches(BLOCKING_TOAST)) return true;
    if (cover.matches(SUB_VIEW)) return Boolean(getCoveredArea(cover)?.contains(target));
    return Boolean(layer.compareDocumentPosition(cover) & Node.DOCUMENT_POSITION_FOLLOWING);
  };
  return [...document.querySelectorAll<HTMLElement>(`${MODAL_DIALOG}, ${SUB_VIEW}, ${BLOCKING_TOAST}`)].some(
    (cover) => !cover.contains(target) && cover.getClientRects().length > 0 && isAbove(cover),
  );
}

/** 사라졌거나, 닫히는 것 안에 있거나, 덮여서 누를 수 없는지. */
const isUnreachable = (target: HTMLElement) => !target.isConnected || target.closest("[data-closing]") !== null || isCovered(target);

function subscribeToDocument(listener: () => void) {
  const observer = new MutationObserver(listener);
  observer.observe(document.body, { childList: true, subtree: true, attributeFilter: ["data-closing"] });
  return () => observer.disconnect();
}
const subscribeToNothing = () => () => {};

/** 대상이 사라지거나 덮였는지. 자리로는 알 수 없어 문서를 지켜본다. */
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
