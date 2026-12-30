import {
  autoUpdate,
  flip,
  offset,
  size as floatingSize,
  useDismiss,
  useFloating,
  useInteractions,
  useListNavigation,
  useRole,
} from "@floating-ui/react";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { FloatingPortal } from "@/components/_shared/floating-portal";
import { sideOf, useUntilPlaced } from "@/components/_shared/side";
import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

export interface SuggestionOption {
  value: string;
  /** 보일 글자. @default value */
  label?: string;
  /** 둘째 줄 설명. */
  description?: ReactNode;
  disabled?: boolean;
}

/** 문자열과 객체를 섞어 받은 목록을 객체로 맞춘다. */
export function normalizeOptions(options: readonly (string | SuggestionOption)[]): SuggestionOption[] {
  return options.map((option) =>
    typeof option === "string" ? { value: option, label: option } : { ...option, label: option.label ?? option.value },
  );
}

interface UseSuggestionsOptions {
  options: readonly SuggestionOption[];
  disabled?: boolean;
  loading?: boolean;
  /** 결과가 없을 때 보일 내용. 없으면 패널을 띄우지 않는다. */
  emptyMessage?: ReactNode;
  onSelect: (option: SuggestionOption) => void;
}

/**
 * 직접 입력하는 칸 아래에 제안 목록을 띄운다. 포커스는 입력칸에 두고 목록은 `aria-activedescendant`로만 옮긴다.
 * `Autocomplete`와 `TagInput`이 함께 쓴다.
 */
export function useSuggestions({ options, disabled = false, loading = false, emptyMessage, onSelect }: UseSuggestionsOptions) {
  const messages = useMessages();
  const [wantsOpen, setWantsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const listRef = useRef<Array<HTMLElement | null>>([]);
  const hasPanel = options.length > 0 || loading || emptyMessage != null;
  const isOpen = wantsOpen && hasPanel && !disabled;
  listRef.current.length = options.length;

  const { refs, floatingStyles, context } = useFloating<HTMLElement>({
    open: isOpen,
    onOpenChange: (next) => {
      setWantsOpen(next);
      if (!next) setActiveIndex(null);
    },
    placement: "bottom-start",
    whileElementsMounted: autoUpdate,
    // 패널이 scale로 나타나므로 위치에는 transform을 쓰지 않는다.
    transform: false,
    middleware: [
      offset(4),
      flip({ padding: 8 }),
      floatingSize({
        padding: 8,
        apply({ rects, elements, availableHeight }) {
          elements.floating.style.width = `${rects.reference.width}px`;
          elements.floating.style.maxHeight = `${Math.min(availableHeight, 320)}px`;
        },
      }),
    ],
  });
  const untilPlaced = useUntilPlaced(context);
  const side = sideOf(context.placement);
  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([
    useRole(context, { role: "listbox" }),
    useDismiss(context),
    useListNavigation(context, {
      listRef,
      activeIndex,
      onNavigate: setActiveIndex,
      virtual: true,
      loop: true,
      allowEscape: true,
      disabledIndices: options.flatMap((option, index) => (option.disabled ? [index] : [])),
    }),
  ]);

  const close = () => {
    setWantsOpen(false);
    setActiveIndex(null);
  };
  const activeOption = isOpen && activeIndex !== null ? options[activeIndex] : undefined;

  /** 활성 항목이 있을 때 Enter를 처리한다. 처리했으면 true. */
  const selectActive = (event: KeyboardEvent): boolean => {
    if (event.key !== "Enter" || !activeOption || activeOption.disabled) return false;
    event.preventDefault();
    onSelect(activeOption);
    return true;
  };

  const panel = isOpen && (
    <FloatingPortal>
      <div
        {...slot("suggestion-panel", { side })}
        {...untilPlaced}
        ref={refs.setFloating}
        style={floatingStyles}
        {...getFloatingProps()}
        // 목록을 눌러도 입력칸이 포커스를 잃지 않게 한다. 잃으면 blur로 값이 먼저 확정된다.
        onMouseDown={(event) => event.preventDefault()}
        className={cn(
          "ui-scrollbar ui-motion-pop z-floating overflow-y-auto rounded-surface border border-border-subtle bg-bg-surface p-1 text-sm text-fg-default shadow-overlay outline-none",
          side === "top" ? "origin-bottom" : "origin-top",
        )}
      >
        {options.map((option, index) => (
          <div
            key={option.value}
            {...slot("suggestion-option", { active: activeIndex === index, disabled: option.disabled })}
            {...getItemProps({
              onClick: () => {
                if (!option.disabled) onSelect(option);
              },
            })}
            ref={(node) => {
              listRef.current[index] = node;
            }}
            role="option"
            aria-selected={activeIndex === index}
            aria-disabled={option.disabled || undefined}
            className={cn(
              "rounded-control-small px-2.5 py-2",
              option.disabled ? "cursor-not-allowed text-fg-disabled" : "cursor-pointer",
              activeIndex === index && "bg-bg-subtle",
            )}
          >
            <div className="truncate">{option.label ?? option.value}</div>
            {option.description && <div className="text-xs text-fg-subtle">{option.description}</div>}
          </div>
        ))}
        {options.length === 0 && (
          <div role="option" aria-disabled="true" aria-selected="false" className="px-2.5 py-2 text-fg-muted">
            {loading ? messages.loadingList : emptyMessage}
          </div>
        )}
      </div>
    </FloatingPortal>
  );

  return {
    isOpen,
    open: () => setWantsOpen(true),
    close,
    resetActive: () => setActiveIndex(null),
    selectActive,
    /** 패널 폭과 위치의 기준이 되는 바깥 상자에 붙인다. */
    setAnchor: refs.setPositionReference,
    setInput: refs.setReference,
    getInputProps: getReferenceProps,
    panel,
  };
}
