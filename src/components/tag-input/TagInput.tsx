import { useMergeRefs } from "@floating-ui/react";
import { forwardRef, useRef, useState, type ComponentPropsWithoutRef } from "react";

import { slot } from "@/components/_shared/slot";
import { useFieldControl } from "@/components/_shared/field-context";
import { CONTROL_TEXT_CLASS, type FormFieldSize } from "@/components/_shared/form-size-tokens";
import { matchesQuery } from "@/components/_shared/text-match";
import { useControllable } from "@/components/_shared/use-controllable";
import { useListMotion } from "@/components/_shared/use-list-motion";
import { normalizeOptions, useSuggestions, type SuggestionOption } from "@/components/_shared/use-suggestions";
import { Chip } from "@/components/chip";
import { getFieldVariantClasses, getReadOnlyFieldClass } from "@/components/_shared/field-classes";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { addTags } from "./tag-utils";

const MIN_HEIGHT_CLASS: Record<FormFieldSize, string> = {
  mini: "min-h-control-mini px-1.5 py-0.5",
  small: "min-h-control-small px-2 py-1",
  medium: "min-h-control-medium px-2.5 py-1.5",
  large: "min-h-control-large px-3 py-1.5",
};

export interface TagInputProps
  extends Omit<ComponentPropsWithoutRef<"input">, "value" | "defaultValue" | "onChange" | "size" | "type" | "name"> {
  /** 태그 목록(제어). */
  value?: string[];
  /** @default [] */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** 제안 목록. 이미 넣은 태그는 빼고 보인다. */
  options?: readonly (string | SuggestionOption)[];
  /** 최대 개수. */
  maxTags?: number;
  /** false를 반환한 글자는 태그로 만들지 않고 입력칸에 남긴다. */
  validate?: (tag: string) => boolean;
  /** 태그로 만들지 못했을 때 부른다. 이유는 호출부가 안내한다. */
  onReject?: (rejected: string[]) => void;
  /** 폼 제출용 이름. 태그마다 같은 이름의 값을 하나씩 보낸다. */
  name?: string;
  /** @default "medium" */
  size?: FormFieldSize;
  /** @default false */
  hasError?: boolean;
  /** 바깥 상자에 병합하는 클래스. */
  className?: string;
}

/**
 * 글자를 쳐서 태그 여러 개를 만드는 입력칸. 키워드·받는 사람에 쓴다.
 *
 * - Enter나 쉼표로 넣고, 포커스를 벗어나도 치던 글자를 넣는다. 붙여 넣은 글자는 쉼표와 줄바꿈으로 나눈다.
 * - 빈 칸에서 Backspace를 누르면 마지막 태그를 지운다.
 * - 정해진 목록에서만 고르면 `MultiSelect`를 쓴다.
 *
 * @example
 * ```tsx
 * <TagInput aria-label="키워드" value={tags} onValueChange={setTags} options={["신상", "할인"]} maxTags={5} />
 * ```
 */
export const TagInput = forwardRef<HTMLInputElement, TagInputProps>(
  (
    {
      value,
      defaultValue = [],
      onValueChange,
      options = [],
      maxTags,
      validate,
      onReject,
      name,
      size = "medium",
      hasError = false,
      disabled = false,
      readOnly = false,
      placeholder,
      id,
      className,
      onKeyDown,
      onBlur,
      onPaste,
      ...props
    },
    ref,
  ) => {
    const messages = useMessages();
    const [tags, setTags] = useControllable(value, defaultValue, onValueChange);
    const [draft, setDraft] = useState("");
    const [announcement, setAnnouncement] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);
    const { controlProps } = useFieldControl({ ...props, id, hasError });
    const boxRef = useRef<HTMLDivElement>(null);
    useListMotion(boxRef);
    const isEditable = !disabled && !readOnly;
    const isFull = maxTags !== undefined && tags.length >= maxTags;

    const commit = (text: string) => {
      const result = addTags(tags, text, { maxTags, validate });
      if (result.tags.length > tags.length) {
        setTags(result.tags);
        setAnnouncement(messages.tagsAdded(result.tags.slice(tags.length).join(", ")));
      }
      setDraft(result.rejected.join(", "));
      if (result.rejected.length > 0) onReject?.(result.rejected);
    };
    const remove = (tag: string) => {
      setTags(tags.filter((candidate) => candidate !== tag));
      setAnnouncement(messages.tagRemoved(tag));
      inputRef.current?.focus();
    };

    const suggestions = useSuggestions({
      options: isFull
        ? []
        : normalizeOptions(options).filter(
            (option) => !tags.includes(option.value) && matchesQuery(draft, option.label),
          ),
      disabled: !isEditable,
      onSelect: (option) => {
        commit(option.value);
        suggestions.resetActive();
      },
    });
    // 제안이 없으면 평범한 입력칸이다.
    const comboboxProps =
      options.length > 0
        ? ({ role: "combobox", "aria-autocomplete": "list", "aria-expanded": suggestions.isOpen, "aria-haspopup": "listbox" } as const)
        : { role: undefined, "aria-autocomplete": undefined, "aria-expanded": undefined, "aria-haspopup": undefined };
    const mergedRef = useMergeRefs([ref, inputRef, suggestions.setInput]);
    const mergedBoxRef = useMergeRefs([boxRef, suggestions.setAnchor]);

    return (
      <div
        {...slot("tag-input", { size, invalid: hasError, disabled })}
        ref={mergedBoxRef}
        onMouseDown={(event) => {
          // 칩 사이 빈 곳을 눌러도 입력칸에 포커스한다.
          if (event.target !== event.currentTarget || disabled) return;
          event.preventDefault();
          inputRef.current?.focus();
        }}
        className={cn(
          getFieldVariantClasses("box", hasError, disabled, size),
          getReadOnlyFieldClass(readOnly, disabled),
          "flex h-auto w-full min-w-0 cursor-text flex-wrap items-center gap-1.5 data-disabled:cursor-not-allowed",
          MIN_HEIGHT_CLASS[size],
          className,
        )}
      >
        {tags.map((tag) => (
          <Chip
            key={tag}
            size={size === "mini" ? "mini" : "small"}
            disabled={disabled}
            onRemove={isEditable ? () => remove(tag) : undefined}
          >
            {tag}
          </Chip>
        ))}
        <input
          autoComplete="off"
          {...suggestions.getInputProps({
            ...props,
            onKeyDown: (event) => {
              onKeyDown?.(event as React.KeyboardEvent<HTMLInputElement>);
              // 한글 조합을 끝내는 Enter로 태그가 두 번 들어가지 않게 한다.
              if (event.defaultPrevented || event.nativeEvent.isComposing || !isEditable) return;
              if (suggestions.selectActive(event)) return;
              if ((event.key === "Enter" || event.key === ",") && draft.trim()) {
                event.preventDefault();
                commit(draft);
              } else if (event.key === "Backspace" && draft === "" && tags.length > 0) {
                remove(tags[tags.length - 1]);
              }
            },
          })}
          ref={mergedRef}
          {...controlProps}
          type="text"
          {...comboboxProps}
          disabled={disabled}
          readOnly={readOnly}
          placeholder={tags.length === 0 ? placeholder : undefined}
          value={draft}
          onChange={(event) => {
            const text = event.target.value;
            // 모바일 자판은 쉼표의 keydown을 알려 주지 않아 들어온 글자로도 판정한다.
            if (text.endsWith(",") && !(event.nativeEvent as InputEvent).isComposing) commit(text);
            else setDraft(text);
            suggestions.resetActive();
            suggestions.open();
          }}
          onClick={(event) => {
            props.onClick?.(event);
            suggestions.open();
          }}
          onPaste={(event) => {
            onPaste?.(event);
            const text = event.clipboardData.getData("text");
            if (event.defaultPrevented || !isEditable || !/[,\n]/.test(text)) return;
            event.preventDefault();
            commit(draft + text);
          }}
          onBlur={(event) => {
            suggestions.close();
            if (draft.trim()) commit(draft);
            onBlur?.(event);
          }}
          className={cn(
            "min-w-20 flex-1 bg-transparent px-1 text-fg-default outline-hidden placeholder:text-fg-subtle disabled:cursor-not-allowed",
            CONTROL_TEXT_CLASS[size],
          )}
        />
        {name && !disabled && tags.map((tag) => <input key={tag} type="hidden" name={name} value={tag} />)}
        <span aria-live="polite" className="sr-only">{announcement}</span>
        {suggestions.panel}
      </div>
    );
  },
);

TagInput.displayName = "TagInput";
