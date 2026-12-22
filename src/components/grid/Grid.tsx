import { forwardRef, type ComponentPropsWithoutRef } from "react";

import { slot } from "@/components/_shared/slot";
import { GAP_CLASS, type LayoutGap } from "@/components/_shared/layout-gap";
import { cn } from "@/lib/utils";

export type GridColumnCount = 1 | 2 | 3 | 4 | 5 | 6;
type Breakpoint = "base" | "sm" | "md" | "lg";

export interface GridProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * 열 수. 객체로 주면 폭마다 바꾼다(base부터, sm 640px, md 768px, lg 1024px 이상).
   * `minItemWidth`를 주면 무시한다. @default 1
   */
  columns?: GridColumnCount | Partial<Record<Breakpoint, GridColumnCount>>;
  /** 항목의 최소 폭(px). 들어가는 만큼 열을 자동으로 채운다. */
  minItemWidth?: number;
  /** @default "medium" */
  gap?: LayoutGap;
}

// Tailwind가 스캔하도록 전부 리터럴로 둔다.
const COLUMNS_CLASS: Record<Breakpoint, Record<GridColumnCount, string>> = {
  base: { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-4", 5: "grid-cols-5", 6: "grid-cols-6" },
  sm: { 1: "sm:grid-cols-1", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-4", 5: "sm:grid-cols-5", 6: "sm:grid-cols-6" },
  md: { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4", 5: "md:grid-cols-5", 6: "md:grid-cols-6" },
  lg: { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5", 6: "lg:grid-cols-6" },
};
const BREAKPOINTS: Breakpoint[] = ["base", "sm", "md", "lg"];

/**
 * 같은 폭의 칸으로 나누는 격자. 카드 목록이나 지표 묶음에 쓴다.
 *
 * @example
 * ```tsx
 * <Grid columns={{ base: 1, sm: 2, lg: 4 }}>{stats.map((stat) => <Card key={stat.id}>…</Card>)}</Grid>
 * <Grid minItemWidth={220}>{products}</Grid>
 * ```
 */
export const Grid = forwardRef<HTMLDivElement, GridProps>(
  ({ columns = 1, minItemWidth, gap = "medium", className, style, ...props }, ref) => {
    const byBreakpoint = typeof columns === "number" ? { base: columns } : columns;
    return (
      <div
        {...slot("grid", { gap })}
        {...props}
        ref={ref}
        className={cn(
          "grid",
          GAP_CLASS[gap],
          minItemWidth === undefined &&
            BREAKPOINTS.map((name) => {
              const count = byBreakpoint[name];
              return count && COLUMNS_CLASS[name][count];
            }),
          className,
        )}
        style={
          minItemWidth === undefined
            ? style
            : { gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${minItemWidth}px), 1fr))`, ...style }
        }
      />
    );
  },
);

Grid.displayName = "Grid";
