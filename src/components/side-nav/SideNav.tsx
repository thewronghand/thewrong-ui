import { ChevronRight } from "@/components/_shared/icons";
import { forwardRef, useEffect, useId, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { renderDefaultLink } from "@/components/_shared/default-link";
import type { RenderLink } from "@/components/_shared/render-link";
import { Reveal } from "@/components/_shared/reveal";
import { cn } from "@/lib/utils";

export interface SideNavItem {
  /** 항목을 구별하는 값. 현재 항목(`value`)과 비교한다. */
  value: string;
  label: ReactNode;
  /** 이동할 주소. 없으면 버튼으로 그리고 `onValueChange`만 부른다. */
  href?: string;
  icon?: ReactNode;
  /** 오른쪽 끝 표시. 개수 `Badge` 등. */
  badge?: ReactNode;
  disabled?: boolean;
  /** 하위 항목. 있으면 이 항목은 펼치고 접는 버튼이 되고 `href`는 쓰지 않는다. */
  children?: readonly SideNavItem[];
}

export interface SideNavSection {
  /** 묶음 제목. */
  label?: string;
  items: readonly SideNavItem[];
}

export interface SideNavProps extends Omit<ComponentPropsWithoutRef<"nav">, "children" | "defaultValue"> {
  sections: readonly SideNavSection[];
  /** 현재 항목의 value. 이 항목을 품은 묶음은 자동으로 펼친다. */
  value?: string;
  /** 항목을 누르면 부른다. 링크는 이동도 함께 일어난다. */
  onValueChange?: (value: string) => void;
  /** 라우터 링크로 그린다. */
  renderLink?: RenderLink;
}

const ROW_CLASS =
  "flex w-full min-w-0 items-center gap-2.5 rounded-control-medium px-2.5 py-2 text-left text-sm outline-none transition-colors focus-visible:ring-button focus-visible:ring-inset focus-visible:ring-focus-primary";

function getToneClass(isCurrent: boolean, isDisabled: boolean | undefined): string {
  // 비활성이어도 지금 어디에 있는지는 남긴다.
  if (isDisabled) return cn("cursor-not-allowed text-fg-disabled", isCurrent && "bg-bg-disabled font-medium");
  if (isCurrent) return "cursor-pointer bg-primary-subtle font-medium text-primary-fg";
  return "cursor-pointer text-fg-muted hover:bg-bg-subtle hover:text-fg-default";
}

export function containsValue(item: SideNavItem, value: string | undefined): boolean {
  return value !== undefined && (item.children?.some((child) => child.value === value || containsValue(child, value)) ?? false);
}

interface NavRowProps {
  item: SideNavItem;
  depth: number;
  value?: string;
  onValueChange?: (value: string) => void;
  renderLink: RenderLink;
}

function NavRow({ item, depth, value, onValueChange, renderLink }: NavRowProps) {
  const holdsCurrent = containsValue(item, value);
  const [isExpanded, setIsExpanded] = useState(holdsCurrent);
  const groupId = useId();
  // 다른 곳에서 이동해 현재 항목이 이 묶음 안으로 들어오면 펼친다. 사용자가 접은 뒤에는 그대로 둔다.
  useEffect(() => {
    if (holdsCurrent) setIsExpanded(true);
  }, [holdsCurrent]);

  const isCurrent = item.value === value;
  const content = (
    <>
      {item.icon && <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-4.5">{item.icon}</span>}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.badge && <span className="flex shrink-0">{item.badge}</span>}
    </>
  );
  const className = cn(
    ROW_CLASS,
    getToneClass(isCurrent, item.disabled),
    // 아이콘 폭만큼 들여써 하위 글자가 상위 글자와 맞는다.
    depth === 1 && "pl-9.5",
    depth >= 2 && "pl-13",
  );

  const itemSlot = slot("side-nav-item", {
    current: isCurrent,
    expanded: item.children !== undefined && isExpanded,
    disabled: item.disabled,
  });

  if (item.children) {
    return (
      <li>
        <button
          {...itemSlot}
          type="button"
          aria-expanded={isExpanded}
          aria-controls={isExpanded ? groupId : undefined}
          disabled={item.disabled}
          onClick={() => setIsExpanded(!isExpanded)}
          className={cn(className, holdsCurrent && !isExpanded && "font-medium text-fg-default")}
        >
          {content}
          <ChevronRight
            aria-hidden="true"
            className={cn("size-4 shrink-0 transition-transform motion-reduce:transition-none", isExpanded && "rotate-90")}
          />
        </button>
        <Reveal isOpen={isExpanded}>
          <ul id={groupId} className="mt-0.5 flex flex-col gap-0.5">
            {item.children.map((child) => (
              <NavRow
                key={child.value}
                item={child}
                depth={depth + 1}
                value={value}
                onValueChange={onValueChange}
                renderLink={renderLink}
              />
            ))}
          </ul>
        </Reveal>
      </li>
    );
  }

  const handleSelect = () => onValueChange?.(item.value);
  return (
    <li>
      {item.href !== undefined && !item.disabled ? (
        renderLink({
          ...itemSlot,
          href: item.href,
          className,
          children: content,
          onClick: handleSelect,
          ...(isCurrent ? { "aria-current": "page" as const } : {}),
        })
      ) : (
        <button
          {...itemSlot}
          type="button"
          disabled={item.disabled}
          aria-current={isCurrent ? "page" : undefined}
          onClick={handleSelect}
          className={className}
        >
          {content}
        </button>
      )}
    </li>
  );
}

/**
 * 앱의 세로 주 메뉴. `AppShell`의 `sidebar`에 넣어 쓴다.
 *
 * - `aria-label`을 준다("주 메뉴"). 한 화면에 내비게이션이 여럿이면 이름으로 구별된다.
 * - 화면 안의 내용을 바꾸는 것은 `Tabs`를 쓴다.
 *
 * @example
 * ```tsx
 * <SideNav aria-label="주 메뉴" value={pathname} sections={[{ items: [{ value: "/orders", href: "/orders", label: "주문", icon: <Package /> }] }]} />
 * ```
 */
export const SideNav = forwardRef<HTMLElement, SideNavProps>(
  ({ sections, value, onValueChange, renderLink = renderDefaultLink, className, ...props }, ref) => {
    const baseId = useId();
    return (
      <nav {...slot("side-nav")} {...props} ref={ref} className={cn("flex min-w-0 flex-col gap-5", className)}>
        {sections.map((section, index) => {
          const labelId = `${baseId}-${index}`;
          return (
            <div key={section.label ?? index}>
              {section.label && (
                <div {...slot("side-nav-label")} id={labelId} className="px-2.5 pb-1.5 text-xs font-medium text-fg-subtle">
                  {section.label}
                </div>
              )}
              <ul aria-labelledby={section.label ? labelId : undefined} className="flex flex-col gap-0.5">
                {section.items.map((item) => (
                  <NavRow
                    key={item.value}
                    item={item}
                    depth={0}
                    value={value}
                    onValueChange={onValueChange}
                    renderLink={renderLink}
                  />
                ))}
              </ul>
            </div>
          );
        })}
      </nav>
    );
  },
);

SideNav.displayName = "SideNav";
