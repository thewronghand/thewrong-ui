import { OverlaySurface } from "@/components/_shared/overlay-surface";
import { BOTTOM_SHEET_FORM } from "@/components/bottom-sheet/BottomSheet";
import { drawerSurface, type DrawerProps } from "@/components/drawer/Drawer";
import { modalSurface, type ModalProps } from "@/components/modal/Modal";
import { standardModalProps, type StandardModalProps } from "@/components/modal/StandardModal";
import { useIsMobile } from "@/hooks/useMediaQuery";

interface Variant<Name> {
  /** 넓은 화면(640px 이상)에서 쓸 모양. 나머지 prop은 고른 컴포넌트의 것을 그대로 받는다. @default "modal" */
  variant: Name;
}

export type ResponsiveOverlayProps =
  | (Partial<Variant<"modal">> & Omit<ModalProps, "isOpen">)
  | (Variant<"standard-modal"> & Omit<StandardModalProps, "isOpen">)
  | (Variant<"drawer"> & DrawerProps);

function wideSurface(props: ResponsiveOverlayProps) {
  if (props.variant === "drawer") return drawerSurface(props);
  if (props.variant === "standard-modal") return modalSurface(standardModalProps(props));
  return modalSurface(props);
}

/**
 * 넓은 화면에서는 모달이나 드로어, 640px보다 좁은 화면에서는 바텀시트로 보이는 대화상자.
 *
 * - 바텀시트일 때 `widthPx`는 쓰지 않는다.
 * - 열려 있는 동안 화면 폭이 바뀌어도 내용은 그대로라 입력하던 값이 남는다.
 * - 화면 폭과 상관없이 한 가지 모양이면 `Modal`, `Drawer`, `BottomSheet`를 바로 쓴다.
 *
 * @example
 * ```tsx
 * <ResponsiveOverlay
 *   variant="standard-modal"
 *   open={open}
 *   onOpenChange={setOpen}
 *   title="역할 수정"
 *   primaryAction={{ label: "저장", onClick: save }}
 * >
 *   <Input label="이름" />
 * </ResponsiveOverlay>
 * ```
 */
export function ResponsiveOverlay(props: ResponsiveOverlayProps) {
  const isMobile = useIsMobile();
  const surface = wideSurface(props);
  return <OverlaySurface {...surface} form={isMobile ? BOTTOM_SHEET_FORM : surface.form} />;
}
