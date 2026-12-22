import { type ElementProps, type FloatingContext } from "@floating-ui/react";
import { type KeyboardEvent, type RefObject, useMemo } from "react";

interface EarlyArrowFocusOptions {
  listRef: RefObject<Array<HTMLElement | null>>;
  activeIndex: number | null;
  /** 포커스가 항목이 아니라 검색 입력칸에 머무는 목록이면 false. */
  enabled?: boolean;
}

/**
 * 목록을 연 직후 포커스가 아직 트리거에 있을 때 누른 화살표를 활성 항목에서 이어 가게 한다.
 * `useListNavigation`과 함께 `useInteractions`에 넘긴다.
 *
 * floating-ui는 다음 프레임에 포커스를 항목으로 옮기는데, 그 전에 트리거가 받은 화살표는 첫(또는 끝) 항목으로 보낸다.
 * 느린 기기에서 화살표를 빨리 두 번 누르면 엉뚱한 항목이 활성이 된다.
 */
export function useEarlyArrowFocus(
  { open }: FloatingContext,
  { listRef, activeIndex, enabled = true }: EarlyArrowFocusOptions,
): ElementProps {
  return useMemo(() => {
    if (!enabled || !open || activeIndex === null) return {};
    return {
      reference: {
        // 이동 처리(onKeyDown)보다 먼저 포커스가 항목에 있어야 한다.
        onKeyDownCapture: (event: KeyboardEvent) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          listRef.current[activeIndex]?.focus({ preventScroll: true });
        },
      },
    };
  }, [enabled, open, activeIndex, listRef]);
}
