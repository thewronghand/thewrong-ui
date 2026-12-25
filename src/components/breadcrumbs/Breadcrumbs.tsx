import { ChevronRight, Ellipsis } from "@/components/_shared/icons";
import { Fragment, forwardRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { renderDefaultLink } from "@/components/_shared/default-link";
import type { RenderLink } from "@/components/_shared/render-link";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

export interface BreadcrumbItem {
  label: ReactNode;
  /** 없으면 글자로만 보인다. 마지막 항목은 있어도 링크로 만들지 않는다. */
  href?: string;
  icon?: ReactNode;
}

export interface BreadcrumbsProps extends Omit<ComponentPropsWithoutRef<"nav">, "children"> {
  /** 최상위부터 현재 페이지까지. */
  items: readonly BreadcrumbItem[];
  /** 이 수를 넘으면 가운데를 "…" 버튼으로 접는다. 처음 1개와 끝의 나머지를 남긴다. 2 이상. */
  maxItems?: number;
  /** 항목 사이 기호. @default 오른쪽 꺾쇠 */
  separator?: ReactNode;
  /** 라우터 링크로 그린다. */
  renderLink?: RenderLink;
}

const LINK_CLASS =
  "inline-flex min-w-0 items-center gap-1 rounded-control-mini text-fg-muted outline-none hover:text-fg-default hover:underline focus-visible:ring-button focus-visible:ring-focus-primary";

/**
 * 현재 페이지까지의 경로. 두 단계 이상 깊은 페이지에 쓰고, 얕으면 `PageTitle`만 둔다.
 *
 * @example
 * ```tsx
 * <Breadcrumbs items={[{ label: "상품", href: "/products" }, { label: "겨울 코트" }]} />
 * ```
 */
export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(
  ({ items, maxItems, separator, renderLink = renderDefaultLink, className, ...props }, ref) => {
    const messages = useMessages();
    const [isExpanded, setIsExpanded] = useState(false);
    const limit = maxItems === undefined ? Infinity : Math.max(2, maxItems);
    const isCollapsed = !isExpanded && items.length > limit;
    const tailStart = isCollapsed ? items.length - (limit - 1) : 1;

    const renderItem = (item: BreadcrumbItem, index: number) => {
      const content = (
        <>
          {item.icon && <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-4">{item.icon}</span>}
          <span className="truncate">{item.label}</span>
        </>
      );
      const isCurrent = index === items.length - 1;
      if (isCurrent || item.href === undefined) {
        return (
          <span
            {...slot("breadcrumbs-item", { current: isCurrent })}
            aria-current={isCurrent ? "page" : undefined}
            className={cn("inline-flex min-w-0 items-center gap-1", isCurrent ? "font-medium text-fg-default" : "text-fg-muted")}
          >
            {content}
          </span>
        );
      }
      return renderLink({ ...slot("breadcrumbs-item", { current: false }), href: item.href, className: LINK_CLASS, children: content });
    };

    const divider = (
      <li aria-hidden="true" className="flex shrink-0 text-fg-subtle [&_svg]:size-3.5">
        {separator ?? <ChevronRight />}
      </li>
    );

    return (
      <nav {...slot("breadcrumbs")} aria-label={messages.breadcrumbs} {...props} ref={ref} className={cn("min-w-0 text-sm", className)}>
        <ol className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
          {items.map((item, index) => {
            if (index > 0 && index < tailStart) {
              if (index > 1) return null;
              return (
                <Fragment key="collapsed">
                  {divider}
                  <li className="flex">
                    <button
                      {...slot("breadcrumbs-item", { current: false })}
                      type="button"
                      aria-label={messages.showHiddenLevels}
                      onClick={() => setIsExpanded(true)}
                      className={cn(LINK_CLASS, "cursor-pointer px-1 hover:bg-bg-subtle")}
                    >
                      <Ellipsis aria-hidden="true" className="size-4" />
                    </button>
                  </li>
                </Fragment>
              );
            }
            return (
              <Fragment key={index}>
                {index > 0 && divider}
                <li className="flex max-w-full min-w-0">{renderItem(item, index)}</li>
              </Fragment>
            );
          })}
        </ol>
      </nav>
    );
  },
);

Breadcrumbs.displayName = "Breadcrumbs";
