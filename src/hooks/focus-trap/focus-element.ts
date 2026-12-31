/** 로딩 덮개에 덮여 포커스하지 못한 요소에서 보내는 이벤트. 덮개가 맡았다가 걷힐 때 그 요소로 돌려준다. */
export const FOCUS_BLOCKED = "thewrong-ui:focus-blocked";

export function moveFocus(element: HTMLElement) {
  element.focus({ preventScroll: true });
}

export function focusOrHold(element: HTMLElement) {
  moveFocus(element);
  if (document.activeElement !== element && element.closest("[inert]")) {
    element.dispatchEvent(new Event(FOCUS_BLOCKED, { bubbles: true }));
  }
}

/** 화면에 있고 비활성이 아닌지. 덮인 동안만 비활성일 수 있으므로 덮인 요소는 덮개에 맡긴다. */
export function isFocusable(element: HTMLElement): boolean {
  const isDisabled = element.matches(":disabled") && !element.closest("[inert]");
  return !isDisabled && element.getClientRects().length > 0;
}

/** 포커스를 가진 요소. 아무 데도 없어 body가 활성 요소면 `null`이다. */
export function getFocusedElement(): Element | null {
  const active = document.activeElement;
  return active && active !== document.body && active.isConnected ? active : null;
}
