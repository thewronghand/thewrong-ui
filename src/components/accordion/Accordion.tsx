import { ChevronDown } from "@/components/_shared/icons";
import { createElement, forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { useControllable } from "@/components/_shared/use-controllable";
import { cn } from "@/lib/utils";

export interface AccordionItem {
  value: string;
  title: ReactNode;
  content: ReactNode;
  /** 제목 앞 아이콘. */
  icon?: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps extends Omit<ComponentPropsWithoutRef<"div">, "children" | "defaultValue"> {
  items: readonly AccordionItem[];
  /** 펼친 항목의 value 목록(제어). */
  value?: string[];
  /** 처음 펼칠 항목(비제어). @default [] */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** single은 하나를 펼치면 나머지를 접는다. @default "multiple" */
  mode?: "single" | "multiple";
  /** 제목의 단계(h2~h6). 문서 구조에 맞춘다. @default 3 */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/** 누른 항목을 뒤집은 다음 펼침 목록. */
export function toggleAccordionValue(expanded: readonly string[], value: string, mode: "single" | "multiple"): string[] {
  if (expanded.includes(value)) return expanded.filter((item) => item !== value);
  return mode === "single" ? [value] : [...expanded, value];
}

/**
 * 제목을 눌러 내용을 펼치는 목록. 자주 묻는 질문이나 선택 설정에 쓴다.
 *
 * - 하나만 펼치고 접으면 `Collapsible`, 표의 행을 펼치면 `AccordionTable`을 쓴다.
 * - 모두 읽어야 하는 내용은 접지 않는다.
 * - 접힌 내용도 DOM에 남아 입력 상태가 유지된다.
 *
 * @example
 * ```tsx
 * <Accordion mode="single" items={[{ value: "refund", title: "환불은 어떻게 하나요?", content: "…" }]} />
 * ```
 */
export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(
  ({ items, value, defaultValue = [], onValueChange, mode = "multiple", headingLevel = 3, className, ...props }, ref) => {
    const [expanded, setExpanded] = useControllable(value, defaultValue, onValueChange);
    const baseId = useId();
    return (
      <div {...slot("accordion")} {...props} ref={ref} className={cn("flex flex-col border-t border-border-subtle", className)}>
        {items.map((item, index) => {
          const isExpanded = expanded.includes(item.value);
          const buttonId = `${baseId}-button-${index}`;
          const panelId = `${baseId}-panel-${index}`;
          return (
            <div key={item.value} {...slot("accordion-item", { expanded: isExpanded })} className="border-b border-border-subtle">
              {createElement(
                `h${headingLevel}`,
                { className: "text-sm font-medium" },
                <button
                  {...slot("accordion-trigger", { expanded: isExpanded })}
                  type="button"
                  id={buttonId}
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  disabled={item.disabled}
                  onClick={() => setExpanded(toggleAccordionValue(expanded, item.value, mode))}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-control-medium px-1 py-3.5 text-left text-fg-default outline-none hover:text-fg-accent focus-visible:ring-button focus-visible:ring-inset focus-visible:ring-focus-primary disabled:cursor-not-allowed disabled:text-fg-disabled"
                >
                  {item.icon && <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-4.5">{item.icon}</span>}
                  <span className="min-w-0 flex-1">{item.title}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "size-4 shrink-0 text-icon-secondary transition-transform motion-reduce:transition-none",
                      isExpanded && "rotate-180",
                    )}
                  />
                </button>,
              )}
              {/* visibility도 함께 전환해 접힌 내용이 Tab 순서와 접근성 트리에서 빠진다. 펼칠 때는 바로 보여야 안쪽으로 포커스를 옮길 수 있다. */}
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={cn(
                  "grid duration-control ease-out motion-reduce:transition-none",
                  isExpanded ? "grid-rows-[1fr] transition-[grid-template-rows]" : "invisible grid-rows-[0fr] transition-[grid-template-rows,visibility]",
                )}
              >
                <div className="min-h-0 overflow-hidden">
                  <div {...slot("accordion-content")} className="px-1 pb-4 text-sm text-fg-muted">{item.content}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  },
);

Accordion.displayName = "Accordion";
