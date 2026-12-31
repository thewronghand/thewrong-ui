import { useLayoutEffect, useRef, type RefObject } from "react";

import { FOCUS_BLOCKED, focusOrHold } from "@/hooks/focus-trap/focus-element";
import { getTabbableElements } from "@/hooks/focus-trap/tabbable";

export interface CoverFocusOptions {
  isCovered: boolean;
  /** 덮을 내용. 덮인 동안 `inert`가 된다. */
  content: RefObject<HTMLElement | null>;
  /** 포커스를 맡아 두는 덮개. */
  cover: RefObject<HTMLElement | null>;
  initialFocus?: RefObject<HTMLElement | null>;
}

/**
 * 덮인 동안 내용을 막고, 내용 안에 있던 포커스를 맡았다가 걷히면 돌려준다.
 *
 * 내용 밖의 포커스는 건드리지 않는다. 덮인 내용으로 돌아오려던 포커스(내용에서 연 모달이 닫힐 때)와 `initialFocus`는
 * `FOCUS_BLOCKED`로 넘겨받는다. 걷힌 덮개에 포커스가 닿으면 부를 함수를 돌려준다.
 */
export function useCoverFocus({ isCovered, content, cover, initialFocus }: CoverFocusOptions) {
  const initialFocusRef = useRef(initialFocus);
  initialFocusRef.current = initialFocus;
  const wasCovered = useRef(false);
  /** 덮기 직전에 내용 안에 있던 포커스. */
  const before = useRef<Element | null>(null);
  /** 걷힌 뒤 돌아갈 요소. */
  const returnTo = useRef<(() => HTMLElement | null) | null>(null);

  // 덮으면서 사라지는 요소도 알 수 있게 화면이 바뀌기 전에 읽는다.
  if (isCovered && !wasCovered.current && typeof document !== "undefined") {
    before.current = content.current?.contains(document.activeElement) ? document.activeElement : null;
  }

  const releaseFocus = () => {
    const region = content.current;
    const status = cover.current;
    // 기다리는 동안 다른 곳으로 옮긴 포커스는 건드리지 않는다.
    if (!region || !status || document.activeElement !== status) return;
    const target = returnTo.current?.();
    returnTo.current = null;
    // 바깥 덮개에 아직 덮여 있으면 그 덮개가 이어서 맡는다.
    if (target) focusOrHold(target);
    if (document.activeElement !== status) return;
    // 사라졌거나 계속 비활성이면 내용의 첫 조작부로 간다.
    const next = getTabbableElements(region)[0] ?? region.closest<HTMLElement>('[role="dialog"]');
    if (next) next.focus({ preventScroll: true });
    else status.blur();
  };

  // 덮이거나 걷힐 때만 포커스를 옮긴다. 다시 그릴 때마다 옮기면 사용자가 옮긴 포커스를 빼앗는다.
  useLayoutEffect(() => {
    const region = content.current;
    const status = cover.current;
    if (!region || !status) return;
    wasCovered.current = isCovered;
    if (!isCovered) {
      releaseFocus();
      return;
    }

    const holdFocus = (element: Element) => {
      // 값이 오면서 폼이 새로 만들어지면 `initialFocus`도 새 요소를 가리키므로 걷힐 때 읽는다.
      const isInitial = element === initialFocusRef.current?.current;
      returnTo.current = () => (isInitial ? initialFocusRef.current?.current ?? null : (element as HTMLElement));
      status.focus({ preventScroll: true });
    };
    const handleBlocked = (event: Event) => {
      const element = event.target as Element;
      // 덮개가 겹쳐 있으면 가장 안쪽 것이 맡는다.
      if (element.closest("[inert]") === region) holdFocus(element);
    };

    const active = document.activeElement;
    if (active !== status) returnTo.current = null;
    if (region.contains(active)) holdFocus(active as Element);
    else if (active === document.body && before.current) holdFocus(before.current);
    region.inert = true;
    document.addEventListener(FOCUS_BLOCKED, handleBlocked);
    return () => {
      document.removeEventListener(FOCUS_BLOCKED, handleBlocked);
      region.inert = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 덮이거나 걷힐 때만 돈다.
  }, [isCovered]);

  return releaseFocus;
}
