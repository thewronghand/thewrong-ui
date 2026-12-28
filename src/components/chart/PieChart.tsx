import { forwardRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { EmptyChart } from "./EmptyChart";
import { dottedSlicePaths, slicePath, toSlices } from "./geometry";
import { Swatch } from "./Legend";
import { formatPercent, toNumber } from "./scale";
import { colorName, defaultColor, formatNumber, markStyle } from "./series";
import type { ChartColor } from "./types";
import { useDot, useSize } from "./use-plot";

export interface PieChartItem {
  label: string;
  /** 0보다 작은 값은 0으로 본다. */
  value: number;
  /** 정하지 않으면 순서대로 1~6번 색을 쓴다. */
  color?: ChartColor;
}

export interface PieChartProps extends Omit<ComponentPropsWithoutRef<"div">, "children" | "aria-label"> {
  /** 12시부터 시계 방향으로 놓는다. 6개까지 색으로 구분하므로 작은 것은 "기타"로 묶는다. */
  data: readonly PieChartItem[];
  /** 무엇을 나타낸 차트인지. 스크린리더가 읽는다. */
  "aria-label": string;
  /** `donut`은 가운데를 비워 `center`를 놓을 수 있다. @default "pie" */
  variant?: "pie" | "donut";
  /** 도넛 가운데의 내용. 합계처럼 짧은 것을 둔다. */
  center?: ReactNode;
  /** 원의 지름(px). @default 180 */
  diameter?: number;
  /** @default 천 단위 구분 */
  formatValue?: (value: number) => string;
  /** 보일 값이 없을 때의 글자. */
  emptyMessage?: ReactNode;
}

/** 도넛 구멍의 반지름 비율. */
const HOLE = 0.64;
const GAP = 2;

/**
 * 전체에서 차지하는 몫을 보이는 원 차트. 값과 비율은 옆의 목록에 늘 적혀 있다.
 *
 * @example
 * ```tsx
 * <PieChart aria-label="유입 경로" data={[{ label: "검색", value: 620 }, { label: "직접", value: 240 }]} />
 * ```
 */
export const PieChart = forwardRef<HTMLDivElement, PieChartProps>(
  ({ data, "aria-label": label, variant = "pie", center, diameter = 180, formatValue = formatNumber, emptyMessage, className, ...props }, ref) => {
    const messages = useMessages();
    const circle = useSize<HTMLDivElement>();
    const dot = useDot(circle.element);
    const [active, setActive] = useState<number | null>(null);
    const values = data.map(({ value }) => Math.max(0, toNumber(value) ?? 0));
    const total = values.reduce((sum, value) => sum + value, 0);

    if (total === 0)
      return <EmptyChart {...props} aria-label={label} rootRef={ref} type="pie" height={diameter} className={className}>{emptyMessage ?? messages.noData}</EmptyChart>;

    const radius = diameter / 2;
    const hole = variant === "donut" ? radius * HOLE : 0;
    const slices = toSlices(values);
    const paths = dot.size > 0 ? dottedSlicePaths(slices, radius, hole, dot.size) : slices.map((slice) => slicePath(slice, radius, hole, GAP));
    const colors = data.map(({ color }, index) => color ?? defaultColor(index));
    const hover = (index: number) => ({ onPointerEnter: () => setActive(index), onPointerLeave: () => setActive(null) });

    return (
      <div {...slot("chart", { type: "pie" })} role="group" aria-label={label} {...props} ref={ref} className={cn("flex w-full min-w-0 flex-wrap items-center gap-x-6 gap-y-4 text-sm", className)}>
        <div ref={circle.ref} className="relative shrink-0" style={{ width: diameter, height: diameter }}>
          <div aria-hidden="true" {...slot("chart-marks", { type: "pie" })} className="ui-motion-chart-sweep absolute inset-0">
            {paths.map((path, index) => path && (
              <span
                key={index}
                {...slot("chart-slice", { color: colorName(colors[index]!), active: active === index })}
                {...hover(index)}
                className={cn("ui-chart-mark absolute inset-0 transition-opacity duration-control motion-reduce:transition-none", active !== null && active !== index && "opacity-35")}
                style={{ ...markStyle(colors[index]!), clipPath: `path("${path}")` }}
              />
            ))}
          </div>
          {variant === "donut" && center != null && (
            <div {...slot("chart-center")} className="pointer-events-none absolute flex flex-col items-center justify-center text-center text-fg-default" style={{ inset: radius - hole * 0.85 }}>
              {center}
            </div>
          )}
        </div>
        <ul {...slot("chart-legend")} className="grid min-w-40 flex-1 grid-cols-[auto_minmax(0,1fr)_auto_auto] text-fg-muted">
          {data.map(({ label: name }, index) => (
            <li
              key={index}
              {...hover(index)}
              className={cn("col-span-full grid grid-cols-subgrid items-center gap-x-2 py-1 transition-opacity duration-control motion-reduce:transition-none", active !== null && active !== index && "opacity-50")}
            >
              <Swatch color={colors[index]!} shape="square" />
              <span className="min-w-0 [overflow-wrap:anywhere]">{name}</span>
              <span className="text-right font-medium tabular-nums text-fg-default">{formatValue(values[index]!)}</span>
              <span className="min-w-[4ch] text-right tabular-nums">{formatPercent(values[index]! / total)}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  },
);

PieChart.displayName = "PieChart";
