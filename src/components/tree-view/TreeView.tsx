import { ChevronRight } from "@/components/_shared/icons";
import { forwardRef, useRef, useState, type ComponentPropsWithoutRef, type KeyboardEvent, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { useControllable } from "@/components/_shared/use-controllable";
import { Reveal } from "@/components/_shared/reveal";
import { cn } from "@/lib/utils";

import { getTreeAction, getVisibleNodes } from "./tree-utils";

export interface TreeViewItem {
  /** 트리 전체에서 겹치지 않는 값. */
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  children?: readonly TreeViewItem[];
}

export interface TreeViewProps extends Omit<ComponentPropsWithoutRef<"ul">, "children" | "defaultValue" | "role"> {
  items: readonly TreeViewItem[];
  /** 고른 항목(제어). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 펼친 항목의 value 목록(제어). */
  expanded?: string[];
  /** @default [] */
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
}

/**
 * 폴더·카테고리·조직도처럼 층이 있는 목록. `aria-label`을 준다.
 *
 * - 클릭하면 고르고, 하위 항목이 있으면 함께 펼치거나 접는다.
 * - 키보드: ↑·↓ 이동, → 펼침 또는 첫 하위 항목, ← 접음 또는 상위 항목, Home·End, Enter·Space 선택.
 * - 페이지를 옮기는 메뉴는 링크가 있는 `SideNav`를 쓴다.
 *
 * @example
 * ```tsx
 * <TreeView aria-label="카테고리" defaultExpanded={["clothes"]} value={category} onValueChange={setCategory}
 *   items={[{ value: "clothes", label: "의류", children: [{ value: "coat", label: "코트" }] }]} />
 * ```
 */
export const TreeView = forwardRef<HTMLUListElement, TreeViewProps>(
  (
    { items, value, defaultValue, onValueChange, expanded, defaultExpanded = [], onExpandedChange, className, onKeyDown, ...props },
    ref,
  ) => {
    const [internalValue, setInternalValue] = useState(defaultValue);
    const selected = value ?? internalValue;
    const [expandedValues, setExpandedValues] = useControllable(expanded, defaultExpanded, onExpandedChange);
    const [focused, setFocused] = useState<string>();
    const nodeRefs = useRef(new Map<string, HTMLLIElement>());

    const nodes = getVisibleNodes(items, expandedValues);
    const isVisible = (candidate?: string) => nodes.some((node) => node.item.value === candidate);
    // Tab 정지점은 하나다. 접혀서 사라진 항목이면 고른 항목, 그것도 없으면 첫 항목으로 옮긴다.
    const tabStop = isVisible(focused) ? focused : isVisible(selected) ? selected : nodes[0]?.item.value;

    const setExpandedState = (target: string, isExpanded: boolean) =>
      setExpandedValues(
        isExpanded ? [...expandedValues, target] : expandedValues.filter((candidate) => candidate !== target),
      );
    const select = (item: TreeViewItem) => {
      if (item.disabled) return;
      if (value === undefined) setInternalValue(item.value);
      onValueChange?.(item.value);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || tabStop === undefined) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        const node = nodes.find((candidate) => candidate.item.value === tabStop);
        if (node) select(node.item);
        return;
      }
      const action = getTreeAction(event.key, nodes, tabStop, expandedValues);
      if (!action) return;
      event.preventDefault();
      if (action.type === "focus") nodeRefs.current.get(action.value)?.focus();
      else setExpandedState(action.value, action.type === "expand");
    };

    const renderItems = (branch: readonly TreeViewItem[], level: number): ReactNode =>
      branch.map((item, index) => {
        const hasChildren = Boolean(item.children?.length);
        const isExpanded = hasChildren && expandedValues.includes(item.value);
        const isSelected = item.value === selected;
        return (
          <li
            key={item.value}
            ref={(node) => {
              if (node) nodeRefs.current.set(item.value, node);
              else nodeRefs.current.delete(item.value);
            }}
            role="treeitem"
            aria-level={level}
            aria-posinset={index + 1}
            aria-setsize={branch.length}
            aria-expanded={hasChildren ? isExpanded : undefined}
            aria-selected={isSelected}
            aria-disabled={item.disabled || undefined}
            tabIndex={item.value === tabStop ? 0 : -1}
            onFocus={(event) => {
              if (event.target === event.currentTarget) setFocused(item.value);
            }}
            className="outline-none"
          >
            <div
              {...slot("tree-view-item", { selected: isSelected, expanded: hasChildren && isExpanded, disabled: item.disabled })}
              onClick={() => {
                nodeRefs.current.get(item.value)?.focus();
                if (hasChildren) setExpandedState(item.value, !isExpanded);
                select(item);
              }}
              style={{ paddingLeft: 8 + (level - 1) * 20 }}
              className={cn(
                "flex items-center gap-1.5 rounded-control-small py-1.5 pr-2 text-sm select-none",
                "[li:focus-visible>&]:ring-button [li:focus-visible>&]:ring-inset [li:focus-visible>&]:ring-focus-primary",
                item.disabled
                  ? "text-fg-disabled"
                  : isSelected
                    ? "cursor-pointer bg-primary-subtle font-medium text-primary-fg"
                    : "cursor-pointer text-fg-default hover:bg-bg-subtle",
              )}
            >
              <ChevronRight
                aria-hidden="true"
                className={cn(
                  "size-4 shrink-0 text-icon-secondary transition-transform motion-reduce:transition-none",
                  isExpanded && "rotate-90",
                  !hasChildren && "invisible",
                )}
              />
              {item.icon && <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-4">{item.icon}</span>}
              <span className="min-w-0 truncate">{item.label}</span>
            </div>
            {hasChildren && (
              <Reveal isOpen={isExpanded}>
                <ul role="group">{renderItems(item.children ?? [], level + 1)}</ul>
              </Reveal>
            )}
          </li>
        );
      });

    return (
      <ul {...slot("tree-view")} {...props} ref={ref} role="tree" onKeyDown={handleKeyDown} className={cn("flex min-w-0 flex-col", className)}>
        {renderItems(items, 1)}
      </ul>
    );
  },
);

TreeView.displayName = "TreeView";
