import { memo, useRef, type CSSProperties, type HTMLAttributes, type ReactNode, type Ref } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

import { AxisLabels, longestTexts, Sizer } from "./AxisLabels";
import type { Cells } from "./cells";
import { ChartTooltip } from "./ChartTooltip";
import { Legend, Swatch } from "./Legend";
import { toPercent, type Scale } from "./scale";
import { colorName, markStyle, type SeriesValues } from "./series";
import { useActiveCell } from "./use-active-cell";
import { useSize } from "./use-plot";

interface AxisFrameProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "aria-label"> {
  rootRef: Ref<HTMLDivElement>;
  label: string;
  type: "bar" | "line";
  isHorizontal?: boolean;
  /** 비우면 `minPlotHeight`에 범례와 축을 더한 만큼 높아진다. */
  height?: number | string;
  /** 범례와 축을 뺀 그림의 가장 작은 높이(px). */
  minPlotHeight?: number;
  cells: Cells;
  /** 칸 이름. */
  categories: readonly string[];
  series: readonly SeriesValues[];
  scale: Scale;
  /** 막대 끝의 값이 놓일 자리까지 더한 그림 영역. 그 자리를 넓히고 줄여도 크기가 그대로다. */
  plotRef: Ref<HTMLDivElement>;
  /** 막대 끝의 값처럼 그림 밖으로 나가는 것의 자리(px). */
  headroom?: { top?: number; bottom?: number; left?: number; right?: number };
  /** 처음 나타날 때 드러나기 시작하는 자리. `clip-path`의 `inset()`에 넣는다. */
  revealFrom: string;
  formatValue: (value: number) => string;
  formatTick: (value: number) => string;
  children: ReactNode;
}

const formatOrEmpty = (value: number | null | undefined, formatValue: (value: number) => string) => (value == null ? "–" : formatValue(value));
/** 세로로 늘어놓은 이름 한 줄의 높이(px). */
const NAME = 16;

/** 막대와 선 차트가 함께 쓰는 틀. 범례, 축, 눈금선, 짚은 칸의 값, 스크린리더용 표를 그린다. */
export function AxisFrame({
  rootRef,
  label,
  type,
  isHorizontal = false,
  height,
  minPlotHeight = 0,
  cells,
  categories,
  series,
  scale,
  plotRef,
  headroom,
  revealFrom,
  formatValue,
  formatTick,
  className,
  style,
  children,
  ...props
}: AxisFrameProps) {
  const area = useRef<HTMLDivElement>(null);
  const { index, isByKeyboard, handlers } = useActiveCell(area, cells, isHorizontal);
  const read = (value: number | null | undefined) => formatOrEmpty(value, formatValue);
  const ticks = scale.ticks.map((value): Tick => ({ value, text: formatTick(value), at: toPercent(scale, value) }));
  const shape = type === "bar" ? "square" : "line";

  return (
    <div {...slot("chart", { type })} {...props} ref={rootRef} className={cn("relative flex w-full min-w-0 flex-col text-xs text-fg-muted", className)} style={{ height, ...style }}>
      {series.length > 1 && <Legend series={series} shape={shape} />}
      <div
        className="grid min-h-0 flex-1 grid-cols-[auto_minmax(0,1fr)] gap-x-2"
        style={{ paddingTop: headroom?.top ?? 8, gridTemplateRows: `minmax(${minPlotHeight}px, 1fr) auto` }}
      >
        {isHorizontal ? <CellAxis names={categories} cells={cells} bottom={headroom?.bottom} /> : <TickAxis ticks={ticks} bottom={headroom?.bottom} />}

        <div ref={plotRef} className="relative min-w-0">
          <div
            ref={area}
            role="img"
            aria-label={label}
            tabIndex={0}
            {...handlers}
            className={cn("absolute rounded-control-mini outline-none focus-visible:ring-2 focus-visible:ring-focus-primary", !isHorizontal && "touch-pan-y")}
            style={{ top: 0, right: headroom?.right ?? 0, bottom: headroom?.bottom ?? 0, left: headroom?.left ?? 0 }}
          >
            {ticks.map(({ value, at }) => (
              <span
                key={value}
                {...slot("chart-grid", { zero: value === 0 })}
                className={cn("absolute", isHorizontal ? "inset-y-0 w-px -translate-x-1/2" : "inset-x-0 h-px -translate-y-1/2", value === 0 ? "bg-icon-secondary" : "bg-border-subtle")}
                style={isHorizontal ? { left: `${at}%` } : { top: `${100 - at}%` }}
              />
            ))}
            {index !== null && <Cursor center={cells.center(index)} band={cells.size} isHorizontal={isHorizontal} />}
            <div {...slot("chart-marks", { type })} className="ui-motion-chart absolute inset-0" style={{ "--chart-from": revealFrom } as CSSProperties}>
              {children}
            </div>
            {index !== null && type === "line" && <ActivePoints series={series} index={index} center={cells.center(index)} scale={scale} />}
            {index !== null && (
              <ChartTooltip area={area} center={cells.center(index)} half={cells.size / 2} isHorizontal={isHorizontal}>
                <p className="mb-1 truncate font-medium">{categories[index]}</p>
                <ul className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-0.5">
                  {series.map(({ key, label: name, color, values }) => (
                    <li key={key} className="contents">
                      <Swatch color={color} shape={shape} />
                      <span className="truncate text-fg-muted">{name}</span>
                      <span className="text-right font-medium tabular-nums">{read(values[index])}</span>
                    </li>
                  ))}
                </ul>
              </ChartTooltip>
            )}
          </div>
        </div>

        <div aria-hidden="true" {...slot("chart-axis")} className="relative col-start-2 min-w-0 pt-1.5 tabular-nums" style={{ marginLeft: headroom?.left, marginRight: headroom?.right }}>
          {isHorizontal ? (
            // 왼쪽은 칸 이름의 자리라 0을 눈금선 가운데에 두어도 넘치지 않는다.
            <AxisLabels labels={ticks.map(({ text }) => text)} center={(tick) => ticks[tick]!.at / 100} before={Infinity} after={headroom?.right} />
          ) : (
            <AxisLabels labels={categories} center={cells.center} />
          )}
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        {index !== null && isByKeyboard && `${categories[index]}: ${series.map(({ label: name, values }) => `${name} ${read(values[index])}`).join(", ")}`}
      </span>
      <ValueTable label={label} categories={categories} series={series} formatValue={formatValue} />
    </div>
  );
}

/** 값 축의 눈금 하나. */
interface Tick {
  value: number;
  text: string;
  /** 축에서의 자리(0~100). */
  at: number;
}

interface SideAxisProps {
  axisRef?: Ref<HTMLDivElement>;
  names: readonly string[];
  bottom?: number;
  children: ReactNode;
}

/** 왼쪽 축. 가장 넓은 이름만큼 자리를 차지하고, 이름은 그 위에 겹쳐 놓는다. */
function SideAxis({ axisRef, names, bottom, children }: SideAxisProps) {
  return (
    <div ref={axisRef} aria-hidden="true" {...slot("chart-axis")} className="relative max-w-32 tabular-nums" style={{ marginBottom: bottom }}>
      <Sizer texts={longestTexts(names)} className="h-0 max-w-32 overflow-hidden" />
      {children}
    </div>
  );
}

function TickAxis({ ticks, bottom }: { ticks: readonly Tick[]; bottom?: number }) {
  return (
    <SideAxis names={ticks.map(({ text }) => text)} bottom={bottom}>
      {ticks.map(({ text, at }, row) => (
        <span key={row} className="absolute right-0 -translate-y-1/2 leading-none whitespace-nowrap" style={{ top: `${100 - at}%` }}>
          {text}
        </span>
      ))}
    </SideAxis>
  );
}

function CellAxis({ names, cells, bottom }: { names: readonly string[]; cells: Cells; bottom?: number }) {
  const axis = useSize<HTMLDivElement>();
  // 줄이 이름보다 좁으면 일정한 간격으로 솎는다.
  const step = axis.height === 0 ? 1 : Math.max(1, Math.ceil((NAME * cells.count) / axis.height));
  return (
    <SideAxis axisRef={axis.ref} names={names} bottom={bottom}>
      {names.map((name, row) => row % step === 0 && (
        <span key={row} className="absolute right-0 max-w-full -translate-y-1/2 truncate leading-none py-0.5" style={{ top: `${cells.center(row) * 100}%` }}>
          {name}
        </span>
      ))}
    </SideAxis>
  );
}

/** 선 차트에서 짚은 칸의 값마다 찍는 점. */
function ActivePoints({ series, index, center, scale }: Pick<AxisFrameProps, "series" | "scale"> & { index: number; center: number }) {
  return series.map(({ key, color, values }) => {
    const value = values[index];
    if (value == null) return null;
    return (
      <span
        key={key}
        {...slot("chart-point", { color: colorName(color), active: true })}
        className="ui-chart-mark absolute size-2 -translate-1/2 rounded-circle ring-2 ring-bg-surface"
        style={{ ...markStyle(color), left: `${center * 100}%`, top: `${100 - toPercent(scale, value)}%` }}
      />
    );
  });
}

/** 스크린리더가 읽는 표./** 스크린리더가 읽는 표. 값을 짚을 때마다 모든 행을 다시 그리지 않게 떼어 둔다. */
const ValueTable = memo(function ValueTable({ label, categories, series, formatValue }: Pick<AxisFrameProps, "label" | "categories" | "series" | "formatValue">) {
  return (
    <div className="sr-only">
      <table aria-label={label}>
        <thead>
          <tr>
            <td />
            {series.map(({ key, label: name }) => <th key={key} scope="col">{name}</th>)}
          </tr>
        </thead>
        <tbody>
          {categories.map((name, row) => (
            <tr key={row}>
              <th scope="row">{name}</th>
              {series.map(({ key, values }) => <td key={key}>{formatOrEmpty(values[row], formatValue)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});

/** 짚은 칸. 막대는 칸 전체를, 선은 한 줄을 표시한다. */
function Cursor({ center, band, isHorizontal }: { center: number; band: number; isHorizontal: boolean }) {
  const start = `${(center - band / 2) * 100}%`;
  const size = `${band * 100}%`;
  return (
    <span
      {...slot("chart-cursor", { shape: band > 0 ? "band" : "line" })}
      className={cn("absolute", isHorizontal ? "inset-x-0" : "inset-y-0", band > 0 ? "bg-bg-muted opacity-60" : "w-px -translate-x-1/2 bg-icon-secondary")}
      style={isHorizontal ? { top: start, height: size } : { left: start, width: band > 0 ? size : undefined }}
    />
  );
}
