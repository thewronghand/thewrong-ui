import { ChevronDown, CircleX } from "@/components/_shared/icons";
import {
  CHEVRON_SIZE_CLASS,
  SLOT_BADGE_TEXT_CLASS,
  SLOT_CHILD_ICON_CLASS,
  SLOT_ICON_SIZE_CLASS,
} from "@/components/_shared/form-size-tokens";
import { cn } from "@/lib/utils";

import { LoadingDots } from "./loading-dots";
import type { SelectCommonProps } from "./types";
import type { SelectFieldState } from "./use-select-field";

/** 값을 지우는 X. */
export interface ClearAction {
  /** 보조기술이 읽는 이름. */
  label: string;
  onClear: () => void;
}

interface ClearButtonProps {
  action: ClearAction;
  field: SelectFieldState;
  /** 트리거가 버튼이면 그 안에 버튼을 또 둘 수 없어 span으로 그린다. */
  isInsideButton: boolean;
}

function ClearButton({ action, field, isInsideButton }: ClearButtonProps) {
  const shared = {
    tabIndex: -1,
    // 지우면 X가 사라진다. X가 포커스를 가져가면 함께 잃는다.
    onMouseDown: (event: React.MouseEvent) => event.preventDefault(),
    // 트리거까지 올라가면 지우면서 패널이 여닫힌다.
    onClick: (event: React.MouseEvent) => {
      event.stopPropagation();
      action.onClear();
    },
    "aria-label": action.label,
  };
  const className = cn("flex shrink-0 cursor-pointer items-center", field.iconColor, "hover:text-fg-default");
  const icon = <CircleX className={SLOT_ICON_SIZE_CLASS[field.size]} strokeWidth={1.5} aria-hidden />;

  if (isInsideButton)
    return (
      <span role="button" {...shared} className={className}>
        {icon}
      </span>
    );
  return (
    <button
      type="button"
      {...shared}
      className={cn(
        className,
        "rounded focus:outline-hidden focus-visible:ring-input-clear focus-visible:ring-input-clear-ring",
      )}
    >
      {icon}
    </button>
  );
}

export interface TriggerSlotsProps extends Pick<SelectCommonProps, "suffix" | "trailingIcon" | "badge"> {
  field: SelectFieldState;
  isOpen: boolean;
  isLoading?: boolean;
  /** 지울 값이 없으면 비운다. 비활성은 여기서 막는다. */
  clear: ClearAction | undefined;
  isInsideButton: boolean;
}

/** 트리거의 오른쪽 칸들. 놓는 차례는 suffix, trailingIcon, 로딩, 지우기, badge, 화살표다. */
export function TriggerSlots({ field, isOpen, suffix, trailingIcon, badge, isLoading, clear, isInsideButton }: TriggerSlotsProps) {
  const { size, iconColor, fontSize, disabled } = field;
  return (
    <>
      {suffix && <span className={cn("shrink-0 whitespace-nowrap", fontSize, iconColor)}>{suffix}</span>}
      {trailingIcon && (
        <span className={cn("flex shrink-0 items-center", iconColor, SLOT_CHILD_ICON_CLASS[size])}>{trailingIcon}</span>
      )}
      {isLoading && <LoadingDots className={cn("shrink-0 text-fg-subtle", SLOT_ICON_SIZE_CLASS[size])} />}
      {clear && !disabled && <ClearButton action={clear} field={field} isInsideButton={isInsideButton} />}
      {badge && (
        <span className={cn("flex shrink-0 items-center", SLOT_CHILD_ICON_CLASS[size], SLOT_BADGE_TEXT_CLASS[size])}>
          {badge}
        </span>
      )}
      <ChevronDown
        className={cn("shrink-0 transition-transform", CHEVRON_SIZE_CLASS[size], iconColor, isOpen && "rotate-180")}
        strokeWidth={1.5}
        aria-hidden
      />
    </>
  );
}
