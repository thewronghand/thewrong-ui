import { forwardRef, type ForwardedRef, type ReactElement } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { AxisFrame } from "./AxisFrame";
import { longestTexts, Sizer } from "./AxisLabels";
import { EmptyChart } from "./EmptyChart";
import { niceScale, sum, toPercent, type Scale } from "./scale";
import { colorName, formatNumber, markStyle, presentValues, readSeries, type SeriesValues } from "./series";
import type { AxisChartProps, ChartColor } from "./types";
import { useSize } from "./use-plot";

export interface BarChartProps<T> extends AxisChartProps<T> {
  /** `horizontal`은 이름이 길거나 순위를 보일 때 쓴다. @default "vertical" */
  orientation?: "vertical" | "horizontal";
  /** 계열을 한 막대에 쌓는다. 더한 값에 뜻이 있을 때만 쓴다. @default false */
  isStacked?: boolean;
  /** 막대 끝에 값을 적는다. 쌓은 막대에는 합을 적는다. 나란히 놓은 여러 계열, 자리가 모자란 때, 양수와 음수가 섞여 끝이 둘인 막대에는 적지 않으므로 툴팁에서 읽는다. @default false */
  hasValues?: boolean;
  /** 축이 적어도 여기까지 이어진다. 여러 차트의 눈금을 맞출 때 쓴다. */
  max?: number;
  /** @default 세로는 240, 가로는 막대 수에 맞춘 높이 */
  height?: number | string;
}

interface Segment {
  color: ChartColor;
  from: number;
  to: number;
  /** 값이 없는 쪽으로 가장 바깥에 있어 끝을 둥글린다. */
  isEnd: boolean;
}

/** 칸 하나에 놓을 막대들. 막대 하나는 0에서 양쪽으로 쌓은 조각들이다. */
function toBars(series: readonly SeriesValues[], index: number, isStacked: boolean): Segment[][] {
  if (!isStacked) return series.map(({ color, values }) => (values[index] == null ? [] : [{ color, from: 0, to: values[index]!, isEnd: true }]));
  const ends = { up: 0, down: 0 };
  const segments: Segment[] = [];
  for (const { color, values } of series) {
    const value = values[index];
    if (!value) continue;
    const side = value > 0 ? "up" : "down";
    segments.push({ color, from: ends[side], to: ends[side] + value, isEnd: false });
    ends[side] += value;
  }
  for (const segment of segments) segment.isEnd = segment.to === (segment.to > 0 ? ends.up : ends.down);
  return [segments];
}

const ROUNDED = {
  vertical: { up: "rounded-t-[min(4px,var(--radius-control-mini))]", down: "rounded-b-[min(4px,var(--radius-control-mini))]" },
  horizontal: { up: "rounded-r-[min(4px,var(--radius-control-mini))]", down: "rounded-l-[min(4px,var(--radius-control-mini))]" },
};
/** 쌓은 조각 사이의 틈(px). */
const GAP = 2;

function Bar({ segment: { color, from, to, isEnd }, scale, isHorizontal }: { segment: Segment; scale: Scale; isHorizontal: boolean }) {
  const isDown = to < 0;
  const start = toPercent(scale, Math.min(from, to));
  const length = Math.abs(toPercent(scale, to) - toPercent(scale, from));
  // 바깥에 다른 조각이 더 있으면 틈만큼 짧게 그린다. 아주 작은 값도 한 줄은 남긴다.
  const size = to === from ? "0px" : `max(1px, calc(${length}% - ${isEnd ? 0 : GAP}px))`;
  const near = isDown && !isEnd ? `calc(${start}% + ${GAP}px)` : `${start}%`;
  return (
    <span
      {...slot("chart-bar", { color: colorName(color), orientation: isHorizontal ? "horizontal" : "vertical" })}
      className={cn(
        "ui-chart-mark absolute duration-control ease-out motion-reduce:transition-none",
        isHorizontal ? "inset-y-0 transition-[left,width]" : "inset-x-0 transition-[bottom,height]",
        isEnd && ROUNDED[isHorizontal ? "horizontal" : "vertical"][isDown ? "down" : "up"],
      )}
      style={{ ...markStyle(color), ...(isHorizontal ? { left: near, width: size } : { bottom: near, height: size }) }}
    />
  );
}

/** 이름을 모두 읽을 수 있는 막대 한 줄의 높이(px). */
const ROW = 32;
/** 가로 막대에서 값의 자리를 빼고도 남아야 하는 폭(px). 이보다 좁으면 값을 적지 않는다. */
const MIN_WIDTH = 96;

function BarChartInner<T>(
  {
    data,
    category,
    series,
    "aria-label": label,
    orientation = "vertical",
    isStacked = false,
    hasValues = false,
    max,
    height,
    formatValue = formatNumber,
    formatTick,
    emptyMessage,
    ...props
  }: BarChartProps<T>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const messages = useMessages();
  const plot = useSize<HTMLDivElement>();
  const valueLabel = useSize<HTMLSpanElement>();
  const isHorizontal = orientation === "horizontal";
  const rows = readSeries(data, series);
  const barsPerRow = isStacked ? 1 : Math.max(1, series.length);

  if (presentValues(rows).length === 0)
    return <EmptyChart {...props} aria-label={label} rootRef={ref} type="bar" height={height ?? 240}>{emptyMessage ?? messages.noData}</EmptyChart>;

  const bars = data.map((_, index) => toBars(rows, index, isStacked));
  const ends = bars.flat(2).map(({ to }) => to);
  const hasNegative = ends.some((end) => end < 0);

  // 양쪽으로 쌓은 막대는 끝이 둘이라 합을 적을 자리가 없다.
  const totals = data.map((_, index) => {
    const values = rows.map((row) => row.values[index]).filter((value) => value != null);
    const isMixed = values.some((value) => value > 0) && values.some((value) => value < 0);
    return values.length === 0 || isMixed ? null : sum(values);
  });
  const texts = hasValues && barsPerRow === 1 ? totals.map((total) => (total === null ? null : formatValue(total))) : [];
  const band = (isHorizontal ? plot.height : plot.width) / data.length;
  const room = isHorizontal ? valueLabel.width + 8 : 20;
  const width = plot.width - room * (hasNegative ? 2 : 1);
  const isRoomy = texts.length > 0 && (plot.width === 0 || (isHorizontal ? band >= 14 && width >= MIN_WIDTH : valueLabel.width <= band));
  // 세로에서는 값을 적지 않게 되어도 위의 자리를 남긴다. 폭에 따라 막대의 높이가 바뀌지 않게 하려는 것이다.
  const hasRoom = isHorizontal ? isRoomy : texts.length > 0;
  const headroom = !hasRoom ? undefined : isHorizontal ? { right: room, left: hasNegative ? room : undefined } : { top: room, bottom: hasNegative ? room : undefined };

  const length = isHorizontal ? (hasRoom ? width : plot.width) : plot.height;
  const scale = niceScale([0, ...ends, ...(max === undefined ? [] : [max])], length <= 0 ? 4 : Math.min(6, Math.max(2, Math.floor(length / (isHorizontal ? 80 : 44)))));
  const zero = toPercent(scale, 0);

  return (
    <AxisFrame
      {...props}
      rootRef={ref}
      label={label}
      type="bar"
      isHorizontal={isHorizontal}
      height={height ?? (isHorizontal ? undefined : 240)}
      minPlotHeight={height === undefined && isHorizontal ? data.length * Math.max(ROW, barsPerRow * 14 + 12) : undefined}
      categories={data.map((row) => String(row[category] ?? ""))}
      series={rows}
      scale={scale}
      plotRef={plot.ref}
      headroom={headroom}
      revealFrom={isHorizontal ? `-24px ${100 - zero}% -24px ${zero}%` : `${100 - zero}% -24px ${zero}% -24px`}
      formatValue={formatValue}
      formatTick={formatTick ?? formatValue}
    >
      {texts.length > 0 && <Sizer texts={longestTexts(texts.filter((text) => text !== null))} sizerRef={valueLabel.ref} className="absolute w-max" />}
      {bars.map((group, index) => (
        <div
          key={index}
          className={cn("absolute flex justify-center gap-[min(2px,10%)]", isHorizontal ? "inset-x-0 flex-col items-center" : "inset-y-0")}
          style={isHorizontal ? { top: `${(index + 0.14) * (100 / data.length)}%`, height: `${72 / data.length}%` } : { left: `${(index + 0.14) * (100 / data.length)}%`, width: `${72 / data.length}%` }}
        >
          {group.map((segments, bar) => (
            <div key={bar} className={cn("relative min-w-0 flex-1", isHorizontal ? "max-h-6 w-full" : "max-w-6")}>
              {segments.map((segment, order) => <Bar key={order} segment={segment} scale={scale} isHorizontal={isHorizontal} />)}
              {isRoomy && texts[index] != null && (
                <span
                  {...slot("chart-value")}
                  className={cn("absolute whitespace-nowrap leading-none tabular-nums text-fg-default", isHorizontal ? "top-1/2 -translate-y-1/2" : "left-1/2 -translate-x-1/2")}
                  style={valuePlace(toPercent(scale, totals[index]!), totals[index]! < 0, isHorizontal)}
                >
                  {texts[index]}
                </span>
              )}
            </div>
          ))}
        </div>
      ))}
    </AxisFrame>
  );
}

function valuePlace(end: number, isDown: boolean, isHorizontal: boolean) {
  const [near, far] = isHorizontal ? (["left", "right"] as const) : (["bottom", "top"] as const);
  return isDown ? { [far]: `calc(${100 - end}% + 6px)` } : { [near]: `calc(${end}% + 6px)` };
}

/**
 * 항목마다의 크기를 견주는 막대 차트. 축은 늘 0에서 시작한다.
 *
 * 짚거나 방향키로 옮기면 그 칸의 값을 보인다. 스크린리더에는 같은 값을 표로 읽어 준다.
 *
 * @example
 * ```tsx
 * <BarChart
 *   aria-label="월별 매출"
 *   data={[{ month: "1월", sales: 120 }, { month: "2월", sales: 180 }]}
 *   category="month"
 *   series={[{ key: "sales", label: "매출" }]}
 * />
 * ```
 */
export const BarChart = forwardRef(BarChartInner) as unknown as <T>(props: BarChartProps<T> & { ref?: ForwardedRef<HTMLDivElement> }) => ReactElement;

(BarChart as unknown as { displayName: string }).displayName = "BarChart";
