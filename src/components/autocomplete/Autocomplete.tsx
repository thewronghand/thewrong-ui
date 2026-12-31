import { CircleX, Loader2 } from "@/components/_shared/icons";
import { forwardRef, useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { useMergeRefs } from "@floating-ui/react";

import { slot } from "@/components/_shared/slot";
import { useFieldControl } from "@/components/_shared/field-context";
import { CONTROL_TEXT_CLASS, SLOT_GAP_CLASS, SLOT_ICON_SIZE_CLASS, type FormFieldSize } from "@/components/_shared/form-size-tokens";
import { matchesQuery } from "@/components/_shared/text-match";
import { useControllable } from "@/components/_shared/use-controllable";
import { normalizeOptions, useSuggestions, type SuggestionOption } from "@/components/_shared/use-suggestions";
import { getFieldVariantClasses, getReadOnlyFieldClass } from "@/components/_shared/field-classes";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

export type AutocompleteOption = SuggestionOption;

export interface AutocompleteProps
  extends Omit<ComponentPropsWithoutRef<"input">, "value" | "defaultValue" | "onChange" | "size" | "type" | "prefix"> {
  /** 입력한 글자(제어). 목록에 없는 값도 그대로 받는다. */
  value?: string;
  /** @default "" */
  defaultValue?: string;
  /** 치거나 고를 때마다 글자를 전달한다. */
  onValueChange?: (value: string) => void;
  /** 제안 목록. 글자만 넘겨도 된다. */
  options: readonly (string | AutocompleteOption)[];
  /** 목록에서 고를 때 부른다. 이어서 `onValueChange`도 고른 라벨로 부른다. */
  onOptionSelect?: (option: AutocompleteOption) => void;
  /** 입력에 맞는 것만 보인다. 서버에서 거른 목록을 넘기면 끈다. @default true */
  isFiltered?: boolean;
  /** 제안을 불러오는 중. @default false */
  loading?: boolean;
  /** 맞는 제안이 없을 때 보일 내용. 생략하면 목록을 닫는다. */
  emptyMessage?: ReactNode;
  /** @default "medium" */
  size?: FormFieldSize;
  /** @default false */
  hasError?: boolean;
  /** 값이 있을 때 지우기 버튼을 보인다. @default false */
  clearable?: boolean;
  /** 바깥 상자에 병합하는 클래스. 폭을 정한다. */
  className?: string;
}

/**
 * 직접 치면서 제안도 고를 수 있는 입력칸. 주소·상품명처럼 목록에 없는 값도 받아야 할 때 쓴다.
 *
 * - 목록에 있는 값만 받아야 하면 `Select searchable`, 여러 개를 받으면 `TagInput`을 쓴다.
 * - 값은 항상 글자다. 고른 항목의 id가 필요하면 `onOptionSelect`에서 받고, 글자가 바뀌면 비운다.
 * - 활성 항목이 없을 때 Enter는 폼을 제출한다.
 *
 * @example
 * ```tsx
 * <Autocomplete aria-label="도시" options={["서울", "부산"]} value={city} onValueChange={setCity} />
 * ```
 */
export const Autocomplete = forwardRef<HTMLInputElement, AutocompleteProps>(
  (
    {
      value,
      defaultValue = "",
      onValueChange,
      options,
      onOptionSelect,
      isFiltered = true,
      loading = false,
      emptyMessage,
      size = "medium",
      hasError = false,
      clearable = false,
      disabled = false,
      readOnly = false,
      id,
      className,
      onKeyDown,
      onFocus,
      onBlur,
      ...props
    },
    ref,
  ) => {
    const messages = useMessages();
    const [text, setText] = useControllable(value, defaultValue, onValueChange);
    const inputRef = useRef<HTMLInputElement>(null);
    const { controlProps } = useFieldControl({ ...props, id, hasError });
    const normalized = normalizeOptions(options);
    // 고른 라벨이 그대로 있으면 아직 고치지 않은 것이라 다른 제안도 볼 수 있게 전부 보인다.
    const isExact = normalized.some((option) => option.label === text);
    const visible =
      isFiltered && !isExact ? normalized.filter((option) => matchesQuery(text, option.label)) : normalized;

    const suggestions = useSuggestions({
      options: visible,
      disabled: disabled || readOnly,
      loading,
      emptyMessage,
      onSelect: (option) => {
        onOptionSelect?.(option);
        setText(option.label ?? option.value);
        suggestions.close();
      },
    });
    const mergedRef = useMergeRefs([ref, inputRef, suggestions.setInput]);

    return (
      <div
        {...slot("autocomplete", { size, invalid: hasError, disabled })}
        ref={suggestions.setAnchor}
        className={cn(
          getFieldVariantClasses("box", hasError, disabled, size),
          getReadOnlyFieldClass(readOnly, disabled),
          "flex w-full min-w-0 items-center",
          SLOT_GAP_CLASS[size],
          className,
        )}
      >
        <input
          autoComplete="off"
          {...suggestions.getInputProps({
            ...props,
            onKeyDown: (event) => {
              onKeyDown?.(event as React.KeyboardEvent<HTMLInputElement>);
              if (event.defaultPrevented || event.nativeEvent.isComposing) return;
              suggestions.selectActive(event);
            },
          })}
          ref={mergedRef}
          {...controlProps}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={suggestions.isOpen}
          disabled={disabled}
          readOnly={readOnly}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            suggestions.resetActive();
            suggestions.open();
          }}
          onFocus={onFocus}
          onClick={(event) => {
            props.onClick?.(event);
            suggestions.open();
          }}
          onBlur={(event) => {
            suggestions.close();
            onBlur?.(event);
          }}
          className={cn(
            "min-w-0 flex-1 bg-transparent text-fg-default outline-hidden placeholder:text-fg-subtle disabled:cursor-not-allowed disabled:text-fg-disabled",
            CONTROL_TEXT_CLASS[size],
          )}
        />
        {loading && <Loader2 aria-hidden="true" className={cn("shrink-0 animate-spin text-icon-secondary", SLOT_ICON_SIZE_CLASS[size])} />}
        {clearable && text !== "" && !disabled && !readOnly && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={messages.clearInput}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              setText("");
              inputRef.current?.focus();
            }}
            className="flex shrink-0 cursor-pointer text-fg-muted hover:text-fg-default"
          >
            <CircleX aria-hidden="true" strokeWidth={1.5} className={SLOT_ICON_SIZE_CLASS[size]} />
          </button>
        )}
        {suggestions.panel}
      </div>
    );
  },
);

Autocomplete.displayName = "Autocomplete";
