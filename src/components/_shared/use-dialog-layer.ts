import { useEffect, useId, useRef } from "react";

// 훅 배럴은 motion·react-virtual을 함께 끌어오므로 필요한 파일만 직접 가져온다.
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useScrollLock } from "@/hooks/useScrollLock";
import { overlayStack } from "@/lib/overlay-stack";

/**
 * motion 없이 만드는 전체 화면 dialog의 공통 동작 — 스크롤 잠금, 포커스 트랩, 맨 위일 때만 닫히는 ESC.
 * 시트 요소에는 `role="dialog"`, `aria-modal="true"`, `tabIndex={-1}`을 준다.
 */
export function useDialogLayer(sheet: HTMLElement | null, isOpen: boolean, onClose: () => void) {
  const overlayId = useId();
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return;
    overlayStack.push(overlayId);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing || !overlayStack.isTop(overlayId)) return;
      onCloseRef.current();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      overlayStack.pop(overlayId);
    };
  }, [isOpen, overlayId]);

  useScrollLock(isOpen);
  useFocusTrap(sheet, { enabled: isOpen, canTrap: () => overlayStack.isTop(overlayId) });
}
