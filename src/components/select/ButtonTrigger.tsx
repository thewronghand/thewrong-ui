import type { useInteractions } from "@floating-ui/react";
import type { KeyboardEvent, ReactNode, Ref } from "react";

import { SLOT_GAP_CLASS } from "@/components/_shared/form-size-tokens";
import { cn } from "@/lib/utils";

import { TriggerSlots, type TriggerSlotsProps } from "./trigger-slots";
import { getComboboxProps, type OptionListState } from "./use-option-list";

interface ButtonTriggerProps extends Omit<TriggerSlotsProps, "isInsideButton" | "isLoading"> {
  list: OptionListState;
  /** 고른 값이나 placeholder. */
  text: ReactNode;
  textRef: Ref<HTMLSpanElement>;
  triggerRef: Ref<HTMLButtonElement>;
  getReferenceProps: ReturnType<typeof useInteractions>["getReferenceProps"];
  /** 닫힌 트리거에서 Backspace나 Delete를 눌렀을 때 부른다. 지울 값이 없으면 비운다. 비활성은 여기서 막는다. */
  onClearByKey: (() => void) | undefined;
  "data-testid"?: string;
}

/** 누르면 목록이 열리는 버튼. MultiSelect와 검색이 없는 Select가 쓴다. */
export function ButtonTrigger({
  field,
  list,
  text,
  textRef,
  triggerRef,
  getReferenceProps,
  onClearByKey,
  "data-testid": testId,
  ...slots
}: ButtonTriggerProps) {
  const { trigger, disabled } = field;
  // X는 버튼 안의 span이라 포커스를 받지 못한다. 키보드로는 이것으로 지운다.
  const handleKeyDown = (event: KeyboardEvent) => {
    if (!onClearByKey || disabled || slots.isOpen) return;
    if (event.key !== "Backspace" && event.key !== "Delete") return;
    event.preventDefault();
    onClearByKey();
  };

  return (
    <button
      {...trigger.attributes}
      ref={triggerRef}
      type="button"
      disabled={disabled}
      {...getComboboxProps(list, slots.isOpen)}
      data-testid={testId}
      {...getReferenceProps({ onKeyDown: handleKeyDown, ...field.focusHandlers })}
      {...field.controlProps}
      className={cn(
        trigger.surfaceClass,
        "flex w-full min-w-0 items-center",
        SLOT_GAP_CLASS[field.size],
        disabled ? "cursor-not-allowed" : "cursor-pointer",
        trigger.className,
      )}
    >
      <span ref={textRef} className={cn("min-w-0 flex-1 truncate text-left", field.fontSize, field.textColor)}>
        {text}
      </span>
      <TriggerSlots field={field} {...slots} isInsideButton />
    </button>
  );
}
