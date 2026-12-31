import { forwardRef, type ForwardedRef, type ReactElement } from "react";

import { slot } from "@/components/_shared/slot";
import { useMessages } from "@/locale/context";

import { AxisFrame } from "./AxisFrame";
import { pointCells } from "./cells";
import { EmptyChart } from "./EmptyChart";
import { dottedLinePath, linePath, splitRuns, type Point } from "./geometry";
import { countTicks, niceScale, TICK_GAP, toPercent } from "./scale";
import { colorName, formatNumber, markStyle, presentValues, readSeries } from "./series";
import type { AxisChartProps } from "./types";
import { useDot, useSize } from "./use-plot";

export interface LineChartProps<T> extends AxisChartProps<T> {
  /** 선 아래를 옅게 칠하고 축을 0에서 시작한다. @default false */
  hasArea?: boolean;
  /** 축이 적어도 여기서 시작한다. 0부터 보이려면 0을 준다. @default 값에 맞춘 자리 */
  min?: number;
  /** 축이 적어도 여기까지 이어진다. */
  max?: number;
  /** @default 240 */
  height?: number | string;
}

const polygon = (points: readonly Point[], baseline: number) =>
  `polygon(${[...points, { x: points[points.length - 1]!.x, y: baseline }, { x: points[0]!.x, y: baseline }].map(({ x, y }) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(",")})`;

function LineChartInner<T>(
  {
    data,
    category,
    series,
    "aria-label": label,
    hasArea = false,
    min,
    max,
    height = 240,
    formatValue = formatNumber,
    formatTick,
    emptyMessage,
    ...props
  }: LineChartProps<T>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const messages = useMessages();
  const plot = useSize<HTMLDivElement>();
  const dot = useDot(plot.element);
  const rows = readSeries(data, series);
  const present = presentValues(rows);

  if (present.length === 0)
    return <EmptyChart {...props} aria-label={label} rootRef={ref} type="line" height={height}>{emptyMessage ?? messages.noData}</EmptyChart>;

  const bounds = [min, max, hasArea ? 0 : undefined].filter((value) => value !== undefined);
  const scale = niceScale([...present, ...bounds], countTicks(plot.height, TICK_GAP));
  const cells = pointCells(data.length);
  const baseline = 100 - toPercent(scale, 0);
  const isDotted = dot.size > 0 && plot.width > 0;

  const lines = rows.map(({ key, color, values }) => ({
    key,
    color,
    runs: splitRuns(values.map((value, index) => (value === null ? null : { x: cells.center(index) * 100, y: 100 - toPercent(scale, value) }))),
  }));
  const toPixels = (points: readonly Point[]) => points.map((point) => ({ x: (point.x / 100) * plot.width, y: (point.y / 100) * plot.height }));

  return (
    <AxisFrame
      {...props}
      rootRef={ref}
      label={label}
      type="line"
      height={height}
      cells={cells}
      categories={data.map((row) => String(row[category] ?? ""))}
      series={rows}
      scale={scale}
      plotRef={plot.ref}
      revealFrom="-24px 100% -24px -24px"
      formatValue={formatValue}
      formatTick={formatTick ?? formatValue}
    >
      {hasArea && lines.map(({ key, color, runs }) => runs.filter((run) => run.length > 1).map((run, index) => (
        <span
          key={`${key}-${index}`}
          {...slot("chart-area", { color: colorName(color) })}
          className="ui-chart-mark absolute inset-0 opacity-15"
          style={{ ...markStyle(color), clipPath: polygon(run, baseline) }}
        />
      )))}
      <svg
        aria-hidden="true"
        {...slot("chart-lines")}
        viewBox={isDotted ? `0 0 ${plot.width} ${plot.height}` : "0 0 100 100"}
        preserveAspectRatio="none"
        shapeRendering={isDotted ? "crispEdges" : undefined}
        className="absolute inset-0 size-full overflow-visible"
      >
        {lines.map(({ key, color, runs }) => {
          const drawn = runs.filter((run) => run.length > 1);
          return (
            <path
              key={key}
              {...slot("chart-line", { color: colorName(color) })}
              d={drawn.map((run) => (isDotted ? dottedLinePath(toPixels(run), dot.size, dot.thickness) : linePath(run))).join("")}
              vectorEffect="non-scaling-stroke"
              className={isDotted ? "fill-(--chart-series)" : "fill-none stroke-(--chart-series) stroke-(length:--chart-line-width)"}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={markStyle(color)}
            />
          );
        })}
      </svg>
      {/* 양옆이 빈 값이면 이을 선이 없으므로 점으로 남긴다. */}
      {lines.flatMap(({ key, color, runs }) => runs.filter((run) => run.length === 1).map(([point]) => (
        <span
          key={`${key}-${point!.x}`}
          {...slot("chart-point", { color: colorName(color), active: false })}
          className="ui-chart-mark absolute size-1.5 -translate-1/2 rounded-circle"
          style={{ ...markStyle(color), left: `${point!.x}%`, top: `${point!.y}%` }}
        />
      )))}
    </AxisFrame>
  );
}

/**
 * 시간에 따라 바뀌는 값을 잇는 선 차트. 빈 값에서는 선을 끊는다.
 *
 * 짚거나 방향키로 옮기면 그 자리의 모든 계열을 함께 보인다. 스크린리더에는 같은 값을 표로 읽어 준다.
 *
 * @example
 * ```tsx
 * <LineChart
 *   aria-label="주간 방문자"
 *   data={visits}
 *   category="date"
 *   series={[{ key: "web", label: "웹" }, { key: "app", label: "앱" }]}
 * />
 * ```
 */
export const LineChart = forwardRef(LineChartInner) as unknown as <T>(props: LineChartProps<T> & { ref?: ForwardedRef<HTMLDivElement> }) => ReactElement;

(LineChart as unknown as { displayName: string }).displayName = "LineChart";
