import {
  autoUpdate,
  flip,
  offset,
  shift,
  size as floatingSize,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from "@floating-ui/react";
import { FloatingPortal } from "@/components/_shared/floating-portal";
import { Check, ChevronDown } from "@/components/_shared/icons";
import { useState } from "react";

import { sideOf, useUntilPlaced } from "@/components/_shared/side";
import { slot } from "@/components/_shared/slot";
import type { SelectOption } from "@/components/select";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

interface Props {
  label: string;
  options: SelectOption[];
  size: "mini" | "small";
  /** 트리거에 보일 글자. 고른 것이 없으면 빈 문자열이고, 라벨이 placeholder 역할을 한다. */
  triggerText: string;
  /** 값이 있어 라벨이 위로 떠 있어야 하는지. */
  filled: boolean;
  isSelected: (value: string) => boolean;
  onSelect: (value: string) => void;
  /** 여러 개를 고른다. 체크박스를 보이고, 골라도 목록을 닫지 않는다. */
  multiple?: boolean;
}

/**
 * `SearchBoxFloatingSelect`와 `SearchBoxMultiSelect`가 함께 쓰는 트리거와 목록.
 *
 * 값을 읽고 쓰는 일은 두 컴포넌트가 맡는다. `SearchBoxFloatingInput`과 크기, 라벨 규칙이 같다.
 */
export function SearchBoxSelectField({
  label,
  options,
  size,
  triggerText,
  filled,
  isSelected,
  onSelect,
  multiple = false,
}: Props) {
  const messages = useMessages();
  const [isOpen, setIsOpen] = useState(false);

  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    placement: "bottom-start",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(4),
      flip({ fallbackAxisSideDirection: "start" }),
      shift({ padding: 8 }),
      // dropdown width를 trigger와 동기화.
      floatingSize({
        apply({ rects, elements }) {
          Object.assign(elements.floating.style, {
            minWidth: `${rects.reference.width}px`,
          });
        },
      }),
    ],
  });

  const untilPlaced = useUntilPlaced(context);
  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "listbox" });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  const floated = isOpen || filled;

  const heightClass = size === "mini" ? "h-8" : "h-10";
  const radiusClass = size === "mini" ? "rounded-control-mini" : "rounded-control-small";
  const textClass = size === "mini" ? "text-xs" : "text-sm";
  const paddingX = size === "mini" ? "px-2.5" : "px-3";

  return (
    <>
      <button
        {...slot("search-box-field", { active: isOpen })}
        ref={refs.setReference}
        type="button"
        {...getReferenceProps()}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={label}
        className={cn(
          "relative w-full border bg-bg-surface text-left transition-colors focus-visible:border-primary-indicator focus-visible:outline-hidden",
          heightClass,
          radiusClass,
          paddingX,
          isOpen ? "border-primary-indicator" : "border-border-subtle",
        )}
      >
        <div className="flex h-full w-full items-center justify-between gap-2">
          <span
            className={cn("truncate", textClass, filled ? "text-fg-default" : "text-fg-subtle")}
          >
            {triggerText}
          </span>
          <ChevronDown
            className={cn("h-3.5 w-3.5 shrink-0 text-icon-tertiary transition-transform", isOpen && "rotate-180")}
          />
        </div>
        {/* 플로팅 라벨 — 노치 배경은 트리거 배경(white)과 일치. */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-2 px-1 transition-all bg-bg-surface",
            floated
              ? ["-top-2", size === "mini" ? "text-[10px]" : "text-xs", isOpen ? "text-primary-fg" : "text-fg-muted"]
              : ["top-1/2 -translate-y-1/2 text-fg-subtle", textClass],
          )}
        >
          {label}
        </span>
      </button>
      {isOpen && (
        <FloatingPortal>
          <div
            {...slot("search-box-panel", { side: sideOf(context.placement) })}
            {...untilPlaced}
            ref={refs.setFloating}
            style={floatingStyles}
            {...getFloatingProps()}
            className="ui-scrollbar z-floating max-h-60 overflow-y-auto rounded-surface border border-border-subtle bg-bg-surface py-1 shadow-overlay"
          >
            {options.map((opt) => {
              const optValue = String(opt.value);
              const checked = isSelected(optValue);
              return (
                <button
                  key={optValue}
                  {...slot("search-box-option", { selected: checked })}
                  type="button"
                  onClick={() => {
                    onSelect(optValue);
                    if (!multiple) setIsOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 px-3 py-1.5 text-left transition-colors hover:bg-bg-subtle",
                    textClass,
                    checked ? "text-fg-default" : "text-fg-muted",
                  )}
                  role="option"
                  aria-selected={checked}
                >
                  {multiple && (
                    <span
                      className={cn(
                        "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                        checked ? "border-primary-indicator bg-primary text-fg-on-primary" : "border-border-default",
                      )}
                    >
                      {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                  )}
                  <span className="flex-1 truncate">{opt.label}</span>
                  {!multiple && checked && (
                    <Check className="h-3 w-3 text-primary-fg" strokeWidth={3} />
                  )}
                </button>
              );
            })}
            {options.length === 0 && (
              <div className="px-3 py-2 text-xs text-fg-subtle">
                {messages.noOptions}
              </div>
            )}
          </div>
        </FloatingPortal>
      )}
    </>
  );
}
