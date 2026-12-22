import { type ReactNode, type RefObject } from "react";

import { Button } from "@/components/button";
import type { ButtonAppearance, ButtonVariant } from "@/components/button";
import { useIsMobile } from "@/hooks";
import { Modal } from "./Modal";

export interface StandardModalAction {
  label: ReactNode;
  onClick: () => void;
  variant?: ButtonVariant;
  appearance?: ButtonAppearance;
  /** 좌측에 아이콘. 우측 액션엔 거의 안 쓰지만 leftAction(예: 변경이력)에선 자주 사용. */
  leadingIcon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  /** 액션 버튼을 initialFocus 대상으로 지정할 때 사용한다. */
  ref?: RefObject<HTMLButtonElement | null>;
}

export interface StandardModalProps {
  /** 열림 상태. */
  open?: boolean;
  /** 열림 상태가 바뀌어야 할 때 새 상태로 호출한다. 닫기 버튼·ESC·백드롭·드래그는 `false`를 보낸다. */
  onOpenChange?: (open: boolean) => void;
  /** @deprecated `open`을 쓴다. 둘 다 주면 `open`이 우선한다. */
  isOpen?: boolean;
  /** 닫아야 할 때 호출한다. `onOpenChange`와 함께 주면 둘 다 호출한다. */
  onClose?: () => void;
  /** 머리글 제목이자 대화상자의 접근성 이름. */
  title?: string;
  /** Modal의 첫 포커스 대상. 액션 버튼은 해당 action의 ref로 지정한다. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** 설명할 요소의 id. 기본은 연결하지 않으며 서브뷰가 열린 동안에는 해제한다. */
  describedBy?: string;
  /** Modal의 `dismissible`로 전달한다. footer 액션 버튼의 표시는 바꾸지 않는다. @default true */
  dismissible?: boolean;
  /** Modal의 `trapFocus`로 전달한다(규칙은 Modal 참고). @default true */
  trapFocus?: boolean;
  /** Modal의 `onExitComplete`로 전달한다. 닫힘 모션이 끝난 뒤 호출된다. */
  onExitComplete?: () => void;
  /** 데스크톱에서의 고정 폭(px). 생략하면 콘텐츠 폭에 맞춘다. */
  widthPx?: number;
  /** 우측 슬라이드 서브뷰. ModalSubView 그대로 전달. */
  subView?: ReactNode;
  /**
   * 우측 주 액션. 보통 "저장" / "확인" 등. variant 기본 primary.
   * 미지정이면 footer 자체가 안 그려진다 (단순 알림성 모달은 base Modal로).
   */
  primaryAction?: StandardModalAction;
  /** 우측 보조 액션. 보통 "취소" / "닫기". variant 기본 secondary, appearance 기본 outlined. */
  secondaryAction?: StandardModalAction;
  /**
   * 좌측 보조 액션. 비대칭 footer (예: 좌측 "변경이력", 우측 "닫기/저장")가 필요할 때.
   * 일반 모달에서는 미지정.
   */
  leftAction?: StandardModalAction;
  /**
   * 본문 자동 padding(`px-4 py-5`)을 끄고 호출부가 직접 padding 책임진다.
   * 본문이 카드/테이블/이미지처럼 자체 가장자리까지 가야 하는 경우.
   */
  bodyNoPadding?: boolean;
  children: ReactNode;
}

/**
 * 표준 폼 모달 — Modal 위에 표준 footer + 본문 padding을 강제로 입힌 고수준 컴포넌트.
 *
 * 80% 폼 모달 케이스를 한 번에 표준화한다. 비대칭 액션도 `leftAction` 으로 커버.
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
export function StandardModal({
  open,
  onOpenChange,
  isOpen,
  onClose,
  title,
  initialFocus,
  describedBy,
  dismissible,
  trapFocus,
  onExitComplete,
  widthPx,
  subView,
  primaryAction,
  secondaryAction,
  leftAction,
  bodyNoPadding,
  children,
}: StandardModalProps) {
  // 모바일에서는 footer 버튼을 mini 사이즈로 분기 — 좁은 viewport에서 폭/높이 절약.
  const isMobile = useIsMobile();

  const hasFooter = primaryAction || secondaryAction || leftAction;
  const buttonSize = isMobile ? "mini" : "small";

  const renderActionButton = (
    action: StandardModalAction,
    defaults: { variant: ButtonVariant; appearance?: ButtonAppearance },
  ) => (
    <Button
      ref={action.ref}
      variant={action.variant ?? defaults.variant}
      appearance={action.appearance ?? defaults.appearance}
      size={buttonSize}
      display="block"
      leadingIcon={action.leadingIcon}
      onClick={action.onClick}
      loading={action.loading}
      disabled={action.disabled}
    >
      {action.label}
    </Button>
  );

  return (
    <Modal
      open={open ?? isOpen}
      onOpenChange={onOpenChange}
      onClose={onClose}
      title={title}
      initialFocus={initialFocus}
      describedBy={describedBy}
      dismissible={dismissible}
      trapFocus={trapFocus}
      onExitComplete={onExitComplete}
      widthPx={widthPx}
      bodyPadded
      subView={subView}
      footer={
        hasFooter ? (
          // 모바일에선 px-4·py-3 + 버튼 좁게 / 데스크탑에선 px-5·py-4 + 버튼 넓게.
          <div className="flex items-center justify-between gap-2 border-t border-border-subtle px-4 py-3 sm:px-5 sm:py-4">
            <div>
              {leftAction && (
                <div className="min-w-[88px] whitespace-nowrap sm:min-w-28">
                  {renderActionButton(leftAction, {
                    variant: "tertiary",
                    appearance: "outlined",
                  })}
                </div>
              )}
            </div>
            <div className="flex gap-2">
              {secondaryAction && (
                <div className="w-16 sm:w-24">
                  {renderActionButton(secondaryAction, {
                    variant: "secondary",
                    appearance: "outlined",
                  })}
                </div>
              )}
              {primaryAction && (
                <div className="w-16 sm:w-24">
                  {renderActionButton(primaryAction, { variant: "primary" })}
                </div>
              )}
            </div>
          </div>
        ) : undefined
      }
    >
      {bodyNoPadding ? (
        children
      ) : (
        <div className="px-2 py-3 sm:px-4 sm:py-5">{children}</div>
      )}
    </Modal>
  );
}
