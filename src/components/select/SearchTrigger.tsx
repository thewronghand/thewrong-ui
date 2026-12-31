import type { useInteractions } from "@floating-ui/react";
import type { KeyboardEvent, Ref } from "react";

import { SLOT_GAP_CLASS } from "@/components/_shared/form-size-tokens";
import { cn } from "@/lib/utils";

import { TriggerSlots, type TriggerSlotsProps } from "./trigger-slots";
import type { SelectVariant } from "./types";
import { getComboboxProps, type OptionListState } from "./use-option-list";

/** box가 아닌 variant는 안쪽 input이 포커스를 받아도 상자의 `focus:`가 걸리지 않아 따로 그린다. */
const FOCUS_CLASS: Record<SelectVariant, string> = {
  box: "",
  line: "focus-within:border-primary-indicator",
  big: "focus-within:border-primary-indicator focus-within:ring-control focus-within:ring-primary-indicator",
  hero: "focus-within:border-primary-indicator focus-within:ring-control focus-within:ring-primary-indicator",
};

interface SearchTriggerProps extends Omit<TriggerSlotsProps, "isInsideButton"> {
  list: OptionListState;
  text: string;
  placeholder: string | undefined;
  onTextChange: (text: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  /** 패널을 열어 달라는 요청. 닫혀 있을 때만 부른다. */
  onOpen: () => void;
  openOnFocus: boolean;
  boxRef: Ref<HTMLDivElement>;
  inputRef: Ref<HTMLInputElement>;
  /** 상자의 빈 곳을 눌렀을 때 입력칸에 포커스를 준다. */
  focusInput: () => void;
  getReferenceProps: ReturnType<typeof useInteractions>["getReferenceProps"];
  "data-testid"?: string;
}

/** 직접 입력해 옵션을 거르는 트리거. 상자의 빈 곳이나 아이콘을 눌러도 입력칸에 포커스하고 패널을 연다. */
export function SearchTrigger({
  field,
  list,
  text,
  placeholder,
  onTextChange,
  onKeyDown,
  onOpen,
  openOnFocus,
  boxRef,
  inputRef,
  focusInput,
  getReferenceProps,
  "data-testid": testId,
  ...slots
}: SearchTriggerProps) {
  const { trigger, disabled } = field;
  const { isOpen } = slots;
  const open = () => {
    if (!disabled && !isOpen) onOpen();
  };

  return (
    <div
      {...trigger.attributes}
      ref={boxRef}
      {...getReferenceProps({
        onClick: () => {
          if (disabled) return;
          focusInput();
          open();
        },
      })}
      role="presentation"
      aria-expanded={undefined}
      aria-controls={undefined}
      aria-haspopup={undefined}
      className={cn(
        trigger.surfaceClass,
        "flex w-full min-w-0 items-center",
        SLOT_GAP_CLASS[field.size],
        FOCUS_CLASS[field.variant],
        disabled ? "cursor-not-allowed" : "cursor-text",
        trigger.className,
      )}
    >
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        {...field.controlProps}
        // 닫힌 상태에선 고른 라벨만 보여주는 "chip"이라 native 편집을 막고 clearable이면 Backspace/Delete로 통째 지운다.
        // 열린 상태에선 자유롭게 검색한다.
        readOnly={!isOpen}
        disabled={disabled}
        {...getComboboxProps(list, isOpen)}
        aria-autocomplete="list"
        data-testid={testId}
        value={text}
        placeholder={placeholder}
        onChange={(event) => onTextChange(event.target.value)}
        onKeyDown={onKeyDown}
        onFocus={() => {
          field.focusHandlers.onFocus();
          if (openOnFocus) open();
        }}
        onBlur={field.focusHandlers.onBlur}
        className={cn(
          "min-w-0 flex-1 truncate bg-transparent text-left outline-hidden placeholder:text-fg-subtle",
          field.fontSize,
          field.textColor,
          disabled && "cursor-not-allowed",
        )}
      />
      <TriggerSlots field={field} {...slots} isInsideButton={false} />
    </div>
  );
}
