import { useDragControls, type InertiaOptions, type PanInfo } from "motion/react";
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react";

import { useThemedMotion } from "@/components/_shared/themed-motion";

const DISMISS_OFFSET_PX = 100;
const DISMISS_VELOCITY = 500;

interface UseBottomSheetDragArgs {
  /** 100px 넘게 끌어 내리거나 빠르게 튕기면 호출한다. 여기서 시트를 닫는다. */
  onDismiss: () => void;
  /** true면 끌 수 없다. @default false */
  disabled?: boolean;
}

/**
 * 아래로 끌어 닫는 시트. `BottomSheet`가 쓰는 것과 같은 동작이며, 시트를 직접 만들 때 쓴다.
 *
 * `sheetProps`는 시트인 `motion.div`에, `handleProps`는 손잡이에 펼친다. 손잡이에서만 끌기가 시작되므로 본문 스크롤과
 * 다투지 않는다. 덜 끌고 놓으면 제자리로 돌아가고, 그 움직임은 테마를 따른다.
 *
 * @example
 * ```tsx
 * const { sheetProps, handleProps } = useBottomSheetDrag({ onDismiss: () => setOpen(false) });
 *
 * <motion.div {...sheetProps}>
 *   <div {...handleProps}>{handle}</div>
 *   {children}
 * </motion.div>
 * ```
 */
export function useBottomSheetDrag({ onDismiss, disabled = false }: UseBottomSheetDragArgs) {
  const dragControls = useDragControls();
  const { isStill, steps, move } = useThemedMotion();

  return {
    sheetProps: {
      drag: disabled ? (false as const) : ("y" as const),
      dragListener: false,
      dragControls,
      // 위로는 끌리지 않고 아래로만 늘어난다.
      dragConstraints: { top: 0, bottom: 0 },
      dragElastic: { top: 0, bottom: 0.4 },
      // 놓으면 y를 0으로 되돌린다. 타입에는 관성 값만 있지만 다른 움직임으로 바꿔도 그대로 쓰인다.
      dragTransition: isStill || steps > 0 ? (move({}) as InertiaOptions) : undefined,
      onDragEnd: (_: PointerEvent, info: PanInfo) => {
        if (!disabled && (info.offset.y > DISMISS_OFFSET_PX || info.velocity.y > DISMISS_VELOCITY)) onDismiss();
      },
    },
    handleProps: {
      // 끌면서 글자가 선택되면 다음에는 시트 대신 선택한 글자가 끌린다.
      className: "cursor-grab touch-none select-none active:cursor-grabbing",
      onPointerDown: (event: ReactPointerEvent) => {
        if (!disabled) dragControls.start(event);
      },
      // Safari는 select-none인 손잡이에서 끌어도 본문을 선택한다. 누를 때의 기본 동작을 막아야 선택이 시작되지 않는다.
      onMouseDown: (event: ReactMouseEvent) => {
        if (!disabled) event.preventDefault();
      },
    },
  };
}
