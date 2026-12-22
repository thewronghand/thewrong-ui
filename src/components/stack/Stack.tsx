import { createElement, forwardRef, type ComponentPropsWithoutRef } from "react";

import { GAP_CLASS, type LayoutGap } from "@/components/_shared/layout-gap";
import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

export interface StackProps extends ComponentPropsWithoutRef<"div"> {
  /** `responsive`는 모바일(640px 미만)에서 세로, 그 위에서 가로다. @default "column" */
  direction?: "row" | "column" | "responsive";
  /** 자식 사이 간격. 0·4·8·16·24·32px. @default "medium" */
  gap?: LayoutGap;
  /** 교차축 정렬. @default column은 stretch, 그 밖은 center */
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  /** 주축 정렬. @default "start" */
  justify?: "start" | "center" | "end" | "between";
  /** 넘치면 다음 줄로 넘긴다. @default "nowrap" */
  wrap?: "nowrap" | "wrap";
  /** 그릴 요소. 목록·내비게이션처럼 의미가 있을 때 바꾼다. @default "div" */
  as?: "div" | "section" | "header" | "footer" | "main" | "nav" | "aside" | "ul" | "ol" | "li" | "fieldset";
}

const DIRECTION_CLASS = {
  row: "flex-row",
  column: "flex-col",
  responsive: "flex-col sm:flex-row",
};
const ALIGN_CLASS = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
};
const JUSTIFY_CLASS = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
};
const DEFAULT_ALIGN_CLASS = {
  row: "items-center",
  column: "items-stretch",
  responsive: "items-stretch sm:items-center",
};

/**
 * 자식을 한 줄로 늘어놓고 간격을 준다. Tailwind 없이 `styles.css`만 쓰는 앱에서 배치를 맡는다.
 *
 * @example
 * ```tsx
 * <Stack direction="row" gap="small" justify="between">
 *   <Heading level={2}>주문</Heading>
 *   <Button>새 주문</Button>
 * </Stack>
 * ```
 */
export const Stack = forwardRef<HTMLDivElement, StackProps>(
  ({ direction = "column", gap = "medium", align, justify = "start", wrap = "nowrap", as = "div", className, ...props }, ref) =>
    createElement(as, {
      ...slot("stack", { direction, gap }),
      ...props,
      ref,
      className: cn(
        "flex min-w-0",
        DIRECTION_CLASS[direction],
        GAP_CLASS[gap],
        align ? ALIGN_CLASS[align] : DEFAULT_ALIGN_CLASS[direction],
        JUSTIFY_CLASS[justify],
        wrap === "wrap" && "flex-wrap",
        className,
      ),
    }),
);

Stack.displayName = "Stack";
