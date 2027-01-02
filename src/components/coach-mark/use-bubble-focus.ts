import { useEffect, useRef } from "react";

import { getTabbableElements } from "@/hooks/focus-trap/tabbable";
import { useFocusTrap } from "@/hooks/useFocusTrap";

/**
 * 포커스가 말풍선 안에 있을 때의 ESC로 말풍선만 닫는다. 대화상자는 `window`에서 ESC를 들으므로 `document`에서 멈춘다.
 * 안의 `Select`처럼 먼저 닫을 것이 열려 있으면 그쪽에 맡긴다.
 */
function useEscape(bubble: HTMLElement | null, onEscape: (() => void) | undefined) {
  const latest = useRef(onEscape);
  useEffect(() => {
    latest.current = onEscape;
  });
  useEffect(() => {
    if (!bubble) return;
    let isForInner = false;
    // 안의 것이 먼저 닫히면 열려 있었는지 알 수 없어, 키가 내려가는 길에 본다.
    const look = ({ target }: KeyboardEvent) => {
      isForInner = target instanceof Element && target.matches('[aria-expanded="true"]');
    };
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing || !latest.current) return;
      if (!bubble.contains(event.target as Node)) return;
      event.stopPropagation();
      if (!isForInner) latest.current();
    };
    document.addEventListener("keydown", look, true);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("keydown", look, true);
      document.removeEventListener("keydown", close);
    };
  }, [bubble]);
}

/** 단계가 바뀌며 포커스하던 버튼이 사라지면 말풍선 자체로 옮긴다. */
function useKeepFocus(bubble: HTMLElement | null) {
  useEffect(() => {
    if (!bubble) return;
    let last: Element | null = null;
    const track = ({ target }: FocusEvent) => {
      last = target instanceof Element && target !== bubble && bubble.contains(target) ? target : null;
    };
    const observer = new MutationObserver(() => {
      if (!last || last.isConnected) return;
      last = null;
      if (document.activeElement === document.body) bubble.focus({ preventScroll: true });
    });
    document.addEventListener("focusin", track);
    observer.observe(bubble, { childList: true, subtree: true });
    return () => {
      document.removeEventListener("focusin", track);
      observer.disconnect();
    };
  }, [bubble]);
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
  useEscape(isActive ? bubble : null, onEscape);
}
