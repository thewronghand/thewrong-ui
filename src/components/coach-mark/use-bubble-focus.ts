import { useEffect, useRef, useState, type FocusEvent as ReactFocusEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";

import { getTabbableElements } from "@/hooks/focus-trap/tabbable";
import { useFocusTrap } from "@/hooks/useFocusTrap";

/** 떠 있는 목록이나 패널을 연 요소. 제자리에서 펼치는 버튼은 ESC로 닫히지 않으므로 세지 않는다. */
const OPEN_PANEL_TRIGGER = '[aria-expanded="true"]:is([role="combobox"], [aria-haspopup])';

/**
 * 포커스가 말풍선 안에 있을 때의 ESC로 말풍선만 닫는다. 말풍선에 붙일 `onKeyDown`을 돌려준다.
 *
 * - 대상이 든 `Popover`는 `document`에서, 대화상자는 `window`에서 ESC를 듣는다. 둘 다 닫히지 않게 그 앞에서 멈춘다.
 * - 앱이 만든 목록처럼 `document`에서 ESC를 듣는 것이 안에서 열려 있으면 그쪽에 맡긴다. 이 라이브러리의 것은 스스로 먼저 멈춘다.
 */
function useEscape(bubble: HTMLElement | null, onEscape: (() => void) | undefined) {
  const isForInner = useRef(false);
  const isTaking = onEscape !== undefined;
  useEffect(() => {
    if (!bubble || !isTaking) return;
    // 안의 것이 먼저 닫히면 열려 있었는지 알 수 없어, 키가 내려가는 길에 본다.
    const look = ({ target }: KeyboardEvent) => {
      isForInner.current = target instanceof Element && target.matches(OPEN_PANEL_TRIGGER);
    };
    const keepFromDialog = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.isComposing && bubble.contains(event.target as Node)) event.stopPropagation();
    };
    document.addEventListener("keydown", look, true);
    document.addEventListener("keydown", keepFromDialog);
    return () => {
      document.removeEventListener("keydown", look, true);
      document.removeEventListener("keydown", keepFromDialog);
    };
  }, [bubble, isTaking]);

  return (event: ReactKeyboardEvent) => {
    // 안에서 연 것은 포털에 있어도 React로는 여기까지 올라온다.
    if (event.key !== "Escape" || event.nativeEvent.isComposing || !onEscape || isForInner.current) return;
    if (!bubble?.contains(event.target as Node)) return;
    event.stopPropagation();
    onEscape();
  };
}

/** 단계가 바뀌며 포커스하던 버튼이 사라지거나 말풍선이 다른 층에 새로 만들어지면 말풍선 자체로 옮긴다. */
function useKeepFocus(bubble: HTMLElement | null) {
  // 말풍선 안에서 마지막으로 포커스한 요소. 밖으로 옮겨 가거나 밖을 누르면 비운다.
  const last = useRef<Element | null>(null);
  useEffect(() => {
    if (!bubble) return;
    const recover = () => {
      if (!last.current || last.current.isConnected) return;
      last.current = null;
      if (document.activeElement === document.body) bubble.focus({ preventScroll: true });
    };
    const track = ({ target }: Event) => {
      last.current = target instanceof Element && bubble.contains(target) ? target : null;
    };
    recover();
    const observer = new MutationObserver(recover);
    document.addEventListener("focusin", track);
    document.addEventListener("pointerdown", track, true);
    observer.observe(bubble, { childList: true, subtree: true });
    return () => {
      document.removeEventListener("focusin", track);
      document.removeEventListener("pointerdown", track, true);
      observer.disconnect();
    };
  }, [bubble]);
}

/** 포커스가 말풍선 안에 있는지. 포커스하던 버튼이나 말풍선이 새로 그려지며 사라진 것은 나간 것으로 보지 않는다. */
export function useFocusWithin() {
  const [isWithin, setIsWithin] = useState(false);
  const focusHandlers = {
    // 안에서 연 목록의 포커스도 React로는 여기까지 올라온다.
    onFocus: ({ currentTarget, target }: ReactFocusEvent) => setIsWithin(currentTarget.contains(target)),
    // 창만 바뀌면 `activeElement`는 그대로다.
    onBlur: ({ currentTarget, relatedTarget }: ReactFocusEvent) => setIsWithin(currentTarget.contains(relatedTarget) || currentTarget.contains(document.activeElement)),
  };
  return { isWithin, focusHandlers };
}

interface BubbleFocusOptions {
  target: HTMLElement | null;
  /** 열려 있고 숨지 않았는지. 숨을 때도 닫힐 때처럼 포커스를 돌려준다. */
  isActive: boolean;
  onEscape?: () => void;
}

/**
 * 말풍선의 포커스와 ESC. 열 때 포커스를 옮기지 않고, 포커스가 안에 있는 채로 닫히면 들어오기 전 요소로 돌려준다.
 * 그 요소가 없으면 대상이나 그 안의 첫 정지점으로 보낸다.
 */
export function useBubbleFocus(bubble: HTMLElement | null, { target, isActive, onEscape }: BubbleFocusOptions) {
  // 닫으면서 `target`을 함께 비워도 돌아갈 수 있게 마지막 것을 남긴다.
  const lastTarget = useRef(target);
  if (target) lastTarget.current = target;
  const fallbackFocus = () => (lastTarget.current ? (getTabbableElements(lastTarget.current, true)[0] ?? null) : null);
  useFocusTrap(bubble, { enabled: isActive, trapFocus: false, initialFocus: false, fallbackFocus });
  useKeepFocus(bubble);
  return useEscape(isActive ? bubble : null, onEscape);
}
