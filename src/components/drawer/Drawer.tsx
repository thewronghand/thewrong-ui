import { OVERLAY_PADDING, OverlaySurface, type OverlayForm, type OverlayProps, type OverlaySurfaceProps } from "@/components/_shared/overlay-surface";
import { slot } from "@/components/_shared/slot";

export interface DrawerProps extends OverlayProps {
  /** 패널의 폭(px). 화면보다 넓으면 화면 폭에 맞춘다. @default 480 */
  widthPx?: number;
  /** 본문 안쪽 여백. 기본은 여백 없이 내용이 끝까지 닿는다. @default "none" */
  padding?: "none" | "small" | "medium" | "large";
}

const DRAWER_FORM: OverlayForm = {
  slots: {
    backdrop: slot("drawer-backdrop"),
    root: slot("drawer"),
    header: slot("drawer-header"),
    title: slot("drawer-title"),
    close: slot("drawer-close"),
    body: slot("drawer-body"),
    footer: slot("drawer-footer"),
  },
  splash: { of: "drawer", className: "top-0 right-0" },
  className: "inset-y-0 right-0",
  headerClassName: "border-b border-border-subtle",
  bodyClassName: "ui-scrollbar overflow-x-auto",
  style: (widthPx) => ({ width: widthPx, maxWidth: "100vw" }),
  hidden: { x: "100%" },
  transitions: ({ move, seconds, spring }) => ({
    backdrop: move({ duration: seconds(0.2) }),
    enter: move(spring(30, 280)),
    exit: move(spring(30, 280)),
  }),
};

export const drawerSurface = ({ widthPx = 480, padding = "none", ...props }: DrawerProps): OverlaySurfaceProps => ({
  ...props,
  widthPx,
  form: DRAWER_FORM,
  bodyClassName: OVERLAY_PADDING[padding],
});

/**
 * 화면 오른쪽에서 나오는 패널. 화면 폭과 상관없이 언제나 오른쪽에 붙는다.
 * 좁은 화면에서 바텀시트로 바꾸려면 `ResponsiveOverlay`에 `variant="drawer"`를 준다.
 *
 * 포커스, ESC, 백드롭, 서브뷰의 규칙은 `Modal`과 같다.
 */
export function Drawer(props: DrawerProps) {
  return <OverlaySurface {...drawerSurface(props)} />;
}
