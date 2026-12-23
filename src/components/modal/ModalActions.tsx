import type { ReactNode, RefObject } from "react";

import { Button } from "@/components/button";
import type { ButtonAppearance, ButtonVariant } from "@/components/button";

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

export interface ModalActionsProps {
  /**
   * 우측 주 액션. 보통 "저장" / "확인" 등. variant 기본 primary.
   */
  primaryAction?: StandardModalAction;
  /** 우측 보조 액션. 보통 "취소" / "닫기". variant 기본 secondary, appearance 기본 outlined. */
  secondaryAction?: StandardModalAction;
  /**
   * 좌측 보조 액션. 비대칭 footer (예: 좌측 "변경이력", 우측 "닫기/저장")가 필요할 때.
   * 일반 모달에서는 미지정.
   */
  leftAction?: StandardModalAction;
}

/** 액션 하나를 그린다. 라벨이 길면 최소 폭보다 넓어진다. */
function ActionButton({ action, variant, appearance }: { action: StandardModalAction; variant: ButtonVariant; appearance?: ButtonAppearance }) {
  return (
    <Button
      ref={action.ref}
      variant={action.variant ?? variant}
      appearance={action.appearance ?? appearance}
      size="small"
      display="block"
      leadingIcon={action.leadingIcon}
      onClick={action.onClick}
      loading={action.loading}
      disabled={action.disabled}
    >
      {action.label}
    </Button>
  );
}

/**
 * 저장·취소 버튼 줄. `Modal`, `Drawer`, `BottomSheet`의 `footer`에 넣는다. `StandardModal`에는 이미 들어 있다.
 *
 * @example
 * ```tsx
 * <BottomSheet
 *   open={open}
 *   onOpenChange={setOpen}
 *   title="필터"
 *   footer={<ModalActions primaryAction={{ label: "적용", onClick: apply }} />}
 * >
 * ```
 */
export function ModalActions({ primaryAction, secondaryAction, leftAction }: ModalActionsProps) {
  return (
    <div className="flex items-center justify-between gap-2 border-t border-border-subtle px-4 py-3 whitespace-nowrap sm:px-5 sm:py-4">
      <div>
        {leftAction && (
          <div className="min-w-[88px] sm:min-w-28">
            <ActionButton action={leftAction} variant="tertiary" appearance="outlined" />
          </div>
        )}
      </div>
      <div className="flex gap-2">
        {secondaryAction && (
          <div className="min-w-16 sm:min-w-24">
            <ActionButton action={secondaryAction} variant="secondary" appearance="outlined" />
          </div>
        )}
        {primaryAction && (
          <div className="min-w-16 sm:min-w-24">
            <ActionButton action={primaryAction} variant="primary" />
          </div>
        )}
      </div>
    </div>
  );
}
