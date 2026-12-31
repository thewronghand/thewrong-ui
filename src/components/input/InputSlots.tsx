import {
  SLOT_BADGE_TEXT_CLASS,
  SLOT_CHILD_ICON_CLASS,
  SLOT_ICON_SIZE_CLASS,
} from "@/components/_shared/form-size-tokens";
import { CircleX } from "@/components/_shared/icons";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import type { InputCommonProps } from "./types";
import type { InputFieldState } from "./use-input-field";

/** prefix와 suffix. 비면 그리지 않는다. */
export function SlotText({ field, children }: { field: InputFieldState; children: string | undefined }) {
  return children ? <span className={cn("whitespace-nowrap text-sm", field.slotColor)}>{children}</span> : null;
}

function ClearButton({ field, onClear }: { field: InputFieldState; onClear: () => void }) {
  const messages = useMessages();
  return (
    <button
      type="button"
      onClick={onClear}
      aria-label={messages.clearInput}
      // focus-visible로 키보드 사용자에게만 ring을 보여 마우스 클릭 후 잔상 ring을 피한다.
      className={cn(
        "flex shrink-0 cursor-pointer items-center rounded",
        field.slotColor,
        "hover:text-fg-default focus:outline-hidden focus-visible:ring-input-clear focus-visible:ring-input-clear-ring",
      )}
    >
      <CircleX className={SLOT_ICON_SIZE_CLASS[field.size]} strokeWidth={1.5} aria-hidden="true" />
    </button>
  );
}

interface TrailingSlotsProps extends Pick<InputCommonProps, "suffix" | "trailingIcon" | "badge"> {
  field: InputFieldState;
  /** 지금 지울 수 없으면 비운다. */
  onClear: (() => void) | undefined;
}

/** 입력 오른쪽의 칸들. 놓는 차례는 suffix, trailingIcon, 지우기, badge다. */
export function TrailingSlots({ field, suffix, trailingIcon, onClear, badge }: TrailingSlotsProps) {
  const iconSize = SLOT_CHILD_ICON_CLASS[field.size];
  return (
    <>
      <SlotText field={field}>{suffix}</SlotText>
      {trailingIcon && (
        <span className={cn("flex shrink-0 items-center", field.slotColor, iconSize)}>{trailingIcon}</span>
      )}
      {onClear && <ClearButton field={field} onClear={onClear} />}
      {badge && (
        <span className={cn("flex shrink-0 items-center", iconSize, SLOT_BADGE_TEXT_CLASS[field.size])}>{badge}</span>
      )}
    </>
  );
}
