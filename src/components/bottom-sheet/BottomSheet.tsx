import { OVERLAY_PADDING, OverlaySurface, type OverlayForm, type OverlayProps, type OverlaySurfaceProps } from "@/components/_shared/overlay-surface";
import { slot } from "@/components/_shared/slot";

export interface BottomSheetProps extends OverlayProps {
  /** 본문 안쪽 여백. 기본은 여백 없이 내용이 끝까지 닿는다. @default "none" */
  padding?: "none" | "small" | "medium" | "large";
}

export const BOTTOM_SHEET_FORM: OverlayForm = {
  slots: {
    backdrop: slot("bottom-sheet-backdrop"),
    root: slot("bottom-sheet"),
    header: slot("bottom-sheet-header"),
    title: slot("bottom-sheet-title"),
    close: slot("bottom-sheet-close"),
    body: slot("bottom-sheet-body"),
    footer: slot("bottom-sheet-footer"),
  },
  handle: slot("bottom-sheet-handle"),
  splash: { of: "bottom-sheet", className: "-bottom-8 inset-x-0 mx-auto" },
  // 화면 바닥보다 32px 아래까지 이어 둔다. 스프링이나 드래그로 살짝 들려도 바닥에 백드롭이 비치지 않는다.
  className:
    "-bottom-8 left-0 right-0 mx-auto max-h-[88vh] w-full max-w-[640px] rounded-t-sheet pb-[calc(2rem+env(safe-area-inset-bottom))] shadow-overlay",
  bodyClassName: "overflow-x-hidden",
  hidden: { y: "100%" },
  transitions: ({ move, cssMove, seconds, spring }) => {
    // 끌어 내린 자리에서도 여기서부터 이어서 내려간다. 이보다 짧거나 끝에서 빨라지면 놓자마자 사라진 것처럼 보인다.
    const ease = [0.4, 0.1, 0.6, 0.9] as const;
    return {
      backdrop: cssMove(0.2),
      // damping 38은 임계감쇠(2*sqrt(320) ≈ 35.8)보다 커서 목표를 지나쳐 들리지 않는다.
      enter: move(spring(38, 320)),
      exit: move({ duration: seconds(0.4), ease }),
      backdropExit: cssMove(0.4, `cubic-bezier(${ease.join(", ")})`),
    };
  },
};

export const bottomSheetSurface = ({ padding = "none", ...props }: BottomSheetProps): OverlaySurfaceProps => ({
  ...props,
  form: BOTTOM_SHEET_FORM,
  bodyClassName: OVERLAY_PADDING[padding],
});

/**
 * 화면 아래에서 올라오는 시트. 화면 폭과 상관없이 언제나 시트다.
 *
 * - 손잡이를 아래로 100px 넘게 끌거나 빠르게 튕기면 닫힌다. 본문에서 시작한 끌기는 스크롤로만 쓴다.
 * - 넓은 화면에서는 폭 640px까지만 넓어지고 가운데에 놓인다.
 * - 포커스, ESC, 백드롭, 서브뷰의 규칙은 `Modal`과 같다.
 *
 * @example
 * ```tsx
 * <BottomSheet open={open} onOpenChange={setOpen} title="정렬" padding="medium">
 *   <Radio.Group … />
 * </BottomSheet>
 * ```
 */
export function BottomSheet(props: BottomSheetProps) {
  return <OverlaySurface {...bottomSheetSurface(props)} />;
}
