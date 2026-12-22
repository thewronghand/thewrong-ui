import { forwardRef, type ComponentPropsWithoutRef, type CSSProperties, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

export interface DescriptionListItem {
  /** React key. 생략하면 순서를 쓴다. */
  key?: string;
  label: ReactNode;
  /** 빈 값(null·undefined·"")은 `emptyText`로 보인다. */
  value: ReactNode;
}

export interface DescriptionListProps extends Omit<ComponentPropsWithoutRef<"dl">, "children"> {
  items: readonly DescriptionListItem[];
  /** 라벨을 값 왼쪽(horizontal)에 둘지 위(vertical)에 둘지. @default "horizontal" */
  orientation?: "horizontal" | "vertical";
  /** 넓은 화면의 열 수. 모바일은 항상 1열이다. @default 1 */
  columns?: 1 | 2 | 3;
  /** horizontal에서 라벨 폭(px). @default 120 */
  labelWidth?: number;
  /** 항목 사이 선. @default false */
  isDivided?: boolean;
  /** 값이 없을 때 보일 글자. @default "-" */
  emptyText?: ReactNode;
}

const COLUMNS_CLASS = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" };

/**
 * 이름과 값의 쌍을 늘어놓는 상세 정보. 주문 상세나 계정 정보처럼 대상 하나를 설명할 때 쓴다.
 * 같은 항목이 여러 건이면 `Table`을 쓴다.
 *
 * @example
 * ```tsx
 * <DescriptionList columns={2} items={[{ label: "이름", value: "홍길동" }, { label: "연락처", value: null }]} />
 * ```
 */
export const DescriptionList = forwardRef<HTMLDListElement, DescriptionListProps>(
  (
    { items, orientation = "horizontal", columns = 1, labelWidth = 120, isDivided = false, emptyText = "-", className, ...props },
    ref,
  ) => (
    <dl
      {...slot("description-list", { orientation, divided: isDivided })}
      {...props}
      ref={ref}
      className={cn("grid gap-x-6 text-sm", !isDivided && "gap-y-3", COLUMNS_CLASS[columns], className)}
    >
      {items.map((item, index) => {
        const isEmpty = item.value === null || item.value === undefined || item.value === "";
        return (
          <div
            key={item.key ?? index}
            className={cn(
              "min-w-0",
              orientation === "horizontal" ? "flex gap-3" : "flex flex-col gap-1",
              isDivided && "border-b border-border-subtle py-3",
            )}
          >
            <dt
              {...slot("description-list-term")}
              className="shrink-0 text-fg-muted"
              style={orientation === "horizontal" ? ({ width: labelWidth } satisfies CSSProperties) : undefined}
            >
              {item.label}
            </dt>
            <dd {...slot("description-list-value")} className={cn("min-w-0 flex-1 wrap-break-word", isEmpty ? "text-fg-subtle" : "text-fg-default")}>
              {isEmpty ? emptyText : item.value}
            </dd>
          </div>
        );
      })}
    </dl>
  ),
);

DescriptionList.displayName = "DescriptionList";
