import { Modal, type ModalProps } from "./Modal";
import { ModalActions, type ModalActionsProps } from "./ModalActions";

export interface StandardModalProps extends Omit<ModalProps, "footer" | "bodyPadded">, ModalActionsProps {
  /**
   * 본문 자동 padding(`px-4 py-5`)을 끄고 호출부가 직접 padding 책임진다.
   * 본문이 카드/테이블/이미지처럼 자체 가장자리까지 가야 하는 경우. @default false
   */
  bodyNoPadding?: boolean;
}

/** 표준 폼 모달을 그리는 `Modal`의 prop. */
export const standardModalProps = ({
  primaryAction,
  secondaryAction,
  leftAction,
  bodyNoPadding = false,
  children,
  ...props
}: StandardModalProps): ModalProps => ({
  ...props,
  bodyPadded: true,
  footer: (primaryAction || secondaryAction || leftAction) && (
    <ModalActions primaryAction={primaryAction && { ...primaryAction, disabled: props.loading || primaryAction.disabled }} secondaryAction={secondaryAction} leftAction={leftAction} />
  ),
  children: bodyNoPadding ? children : <div className="px-2 py-3 sm:px-4 sm:py-5">{children}</div>,
});

/**
 * 표준 폼 모달 — Modal 위에 표준 footer + 본문 padding을 강제로 입힌 고수준 컴포넌트.
 *
 * 80% 폼 모달 케이스를 한 번에 표준화한다. 비대칭 액션도 `leftAction` 으로 커버.
 * `loading`인 동안에는 주 액션도 비활성이다. 아직 오지 않은 값을 저장하지 않게 한다.
 *
 * 자유도가 더 필요한 케이스(footer 자체 자유 배치, 본문에 다른 인터랙션 영역)는
 * base `Modal`로 직접 내려가서 footer/bodyPadded prop을 자유롭게 쓸 것.
 *
 * @example
 * ```tsx
 * <StandardModal
 *   open={open}
 *   onOpenChange={setOpen}
 *   title="역할 수정"
 *   primaryAction={{ label: "저장", onClick: handleSave, loading: isSaving }}
 *   secondaryAction={{ label: "닫기", onClick: () => setOpen(false) }}
 * >
 *   <Input ... />
 * </StandardModal>
 * ```
 */
export function StandardModal(props: StandardModalProps) {
  return <Modal {...standardModalProps(props)} />;
}
