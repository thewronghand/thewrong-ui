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

import { slot } from "@/components/_shared/slot";
import type { SelectOption } from "@/components/select";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

interface Props {
  /** 라벨 — 미선택일 땐 트리거 안의 placeholder처럼, 선택/오픈 시 상단 보더로 부유. */
  label: string;
  options: SelectOption[];
  /** CSV 직렬화된 값. 빈 문자열이면 선택 없음. */
  value: string;
  onChange: (csv: string) => void;
  size: "mini" | "small";
}

/**
 * SearchBox 전용 다중 선택. 트리거 버튼 + 드롭다운 체크박스 리스트.
 *
 * 값은 CSV(string) 직렬화 — URL/zod schema와의 호환을 위해 SearchValues `Record<string, string>`
 * 시그니처를 유지한다. 빈 값이면 미선택, "A,B"면 두 항목 선택.
 *
 * SearchBoxFloatingInput/Select와 동일한 플로팅 라벨 UX. 보더와 라벨이 포커스/오픈 시
 * 시맨틱 primary 색을 따른다.
 *
 * number[] 전용 드롭다운은 적합하지 않아 별도 inline 컴포넌트로 둔다.
 *
 * 위치 계산은 floating-ui 위임 — autoUpdate가 스크롤/리사이즈 시 좌표를 자동 갱신.
 */
export function SearchBoxMultiSelect({
  label,
  options,
  value,
  onChange,
  size,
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

  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "listbox" });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  const selected = value ? value.split(",").filter(Boolean) : [];
  const selectedSet = new Set(selected);
  const filled = selected.length > 0;
  const floated = isOpen || filled;

  const toggle = (optValue: string) => {
    const next = new Set(selectedSet);
    if (next.has(optValue)) next.delete(optValue);
    else next.add(optValue);
    // options 순서 유지를 위해 options 기준으로 재구성.
    const ordered = options
      .filter((o) => next.has(String(o.value)))
      .map((o) => String(o.value));
    onChange(ordered.join(","));
  };

  const heightClass = size === "mini" ? "h-8" : "h-10";
  const radiusClass = size === "mini" ? "rounded-control-mini" : "rounded-control-small";
  const textClass = size === "mini" ? "text-xs" : "text-sm";
  const paddingX = size === "mini" ? "px-2.5" : "px-3";

  // 트리거 텍스트 — 선택된 옵션 라벨 CSV. 미선택이면 비움(라벨이 placeholder 역할).
  const triggerText = filled
    ? options
        .filter((o) => selectedSet.has(String(o.value)))
        .map((o) => o.label)
        .join(", ")
    : "";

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
            {...slot("search-box-panel")}
            ref={refs.setFloating}
            style={floatingStyles}
            {...getFloatingProps()}
            className="ui-scrollbar z-floating max-h-60 overflow-y-auto rounded-surface border border-border-subtle bg-bg-surface py-1 shadow-overlay"
          >
            {options.map((opt) => {
              const optValue = String(opt.value);
              const checked = selectedSet.has(optValue);
              return (
                <button
                  key={optValue}
                  {...slot("search-box-option", { selected: checked })}
                  type="button"
                  onClick={() => toggle(optValue)}
                  className={cn(
                    "flex w-full items-center gap-2 px-3 py-1.5 text-left transition-colors hover:bg-bg-subtle",
                    textClass,
                    checked ? "text-fg-default" : "text-fg-muted",
                  )}
                  role="option"
                  aria-selected={checked}
                >
                  <span
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                      checked ? "border-primary-indicator bg-primary text-fg-on-primary" : "border-border-default",
                    )}
                  >
                    {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span className="flex-1 truncate">{opt.label}</span>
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
