import { memo, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref, type RefObject } from "react";

import { slot } from "@/components/_shared/slot";
import { useClickOutside } from "@/hooks/useClickOutside";
import { cn } from "@/lib/utils";

import { AxisLabels, longestTexts, Sizer } from "./AxisLabels";
import { Legend, Swatch } from "./Legend";
import { toPercent, type Scale } from "./scale";
import { colorName, markStyle, type SeriesValues } from "./series";

interface AxisFrameProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "aria-label"> {
  rootRef: Ref<HTMLDivElement>;
  label: string;
  type: "bar" | "line";
  isHorizontal?: boolean;
  height: number | string;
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
const FORWARD = ["ArrowRight", "ArrowDown"];
const BACKWARD = ["ArrowLeft", "ArrowUp"];

/** 막대와 선 차트가 함께 쓰는 틀. 범례, 축, 눈금선, 짚은 칸의 값, 스크린리더용 표를 그린다. */
export function AxisFrame({
  rootRef,
  label,
  type,
  isHorizontal = false,
  height,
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
  const [active, setActive] = useState<{ index: number; by: "pointer" | "touch" | "keyboard" } | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const clear = () => setActive(null);
  useClickOutside(area, clear, active?.by === "touch");
  // 짚어서 연 값은 포커스가 다른 곳에 있어도 ESC로 닫는다.
  const isPointed = active !== null && active.by !== "keyboard";
  useEffect(() => {
    if (!isPointed) return;
    const close = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [isPointed]);

  const count = categories.length;
  const isBand = type === "bar";
  /** 칸의 가운데(0~1). */
  const center = (index: number) => (isBand ? (index + 0.5) / count : count === 1 ? 0.5 : index / (count - 1));
  const index = active && active.index < count ? active.index : null;

  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const position = isHorizontal ? (event.clientY - box.top) / box.height : (event.clientX - box.left) / box.width;
    const nearest = isBand ? Math.floor(position * count) : Math.round(position * (count - 1));
    const next = Math.min(count - 1, Math.max(0, nearest));
    const by = event.pointerType === "touch" ? "touch" : "pointer";
    setActive((current) => (current?.index === next && current.by === by ? current : { index: next, by }));
  };
  const press = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      // 대화상자 안에서는 값만 닫고 대화상자는 남긴다.
      if (active) event.stopPropagation();
      return clear();
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    let next: number;
    if (FORWARD.includes(event.key)) next = index === null ? 0 : index + 1;
    else if (BACKWARD.includes(event.key)) next = index === null ? count - 1 : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    else return;
    event.preventDefault();
    setActive({ index: Math.min(count - 1, Math.max(0, next)), by: "keyboard" });
  };

  const read = (value: number | null | undefined) => formatOrEmpty(value, formatValue);
  const ticks = scale.ticks.map(formatTick);
  const names = isHorizontal ? categories : ticks;

  return (
    <div {...slot("chart", { type })} {...props} ref={rootRef} className={cn("relative flex w-full min-w-0 flex-col text-xs text-fg-muted", className)} style={{ height, ...style }}>
      {series.length > 1 && <Legend series={series} shape={isBand ? "square" : "line"} />}
      <div
        className="grid min-h-0 flex-1 grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-x-2"
        style={{ paddingTop: headroom?.top ?? 8 }}
      >
        <div aria-hidden="true" {...slot("chart-axis")} className="relative max-w-32 tabular-nums" style={{ marginBottom: headroom?.bottom }}>
          <Sizer texts={longestTexts(names)} className="h-0 max-w-32 overflow-hidden" />
          {isHorizontal
            ? categories.map((name, row) => (
                <span key={row} className="absolute right-0 max-w-full -translate-y-1/2 truncate leading-none py-0.5" style={{ top: `${center(row) * 100}%` }}>
                  {name}
                </span>
              ))
            : ticks.map((tick, row) => (
                <span key={row} className="absolute right-0 -translate-y-1/2 leading-none whitespace-nowrap" style={{ top: `${100 - toPercent(scale, scale.ticks[row]!)}%` }}>
                  {tick}
                </span>
              ))}
        </div>

        <div ref={plotRef} className="relative min-w-0">
          <div
            ref={area}
            role="img"
            aria-label={label}
            tabIndex={0}
            onPointerMove={point}
            onPointerDown={point}
            onPointerLeave={() => setActive((current) => (current?.by === "pointer" ? null : current))}
            onPointerCancel={clear}
            onKeyDown={press}
            onBlur={clear}
            className={cn("absolute rounded-control-mini outline-none focus-visible:ring-2 focus-visible:ring-focus-primary", !isHorizontal && "touch-pan-y")}
            style={{ top: 0, right: headroom?.right ?? 0, bottom: headroom?.bottom ?? 0, left: headroom?.left ?? 0 }}
          >
            {scale.ticks.map((tick) => (
              <span
                key={tick}
                {...slot("chart-grid", { zero: tick === 0 })}
                className={cn("absolute", isHorizontal ? "inset-y-0 w-px -translate-x-1/2" : "inset-x-0 h-px -translate-y-1/2", tick === 0 ? "bg-icon-secondary" : "bg-border-subtle")}
                style={isHorizontal ? { left: `${toPercent(scale, tick)}%` } : { top: `${100 - toPercent(scale, tick)}%` }}
              />
            ))}
            {index !== null && <Cursor center={center(index)} band={isBand ? 1 / count : 0} isHorizontal={isHorizontal} />}
            <div {...slot("chart-marks", { type })} className="ui-motion-chart absolute inset-0" style={{ "--chart-from": revealFrom } as CSSProperties}>
              {children}
            </div>
            {index !== null && !isBand && series.map(({ key, color, values }) => values[index] != null && (
              <span
                key={key}
                {...slot("chart-point", { color: colorName(color), active: true })}
                className="ui-chart-mark absolute size-2 -translate-1/2 rounded-circle ring-2 ring-bg-surface"
                style={{ ...markStyle(color), left: `${center(index) * 100}%`, top: `${100 - toPercent(scale, values[index]!)}%` }}
              />
            ))}
            {index !== null && (
              <Tooltip area={area} center={center(index)} half={isBand ? 0.5 / count : 0} isHorizontal={isHorizontal}>
                <p className="mb-1 truncate font-medium">{categories[index]}</p>
                <ul className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-0.5">
                  {series.map(({ key, label: name, color, values }) => (
                    <li key={key} className="contents">
                      <Swatch color={color} shape={isBand ? "square" : "line"} />
                      <span className="truncate text-fg-muted">{name}</span>
                      <span className="text-right font-medium tabular-nums">{read(values[index])}</span>
                    </li>
                  ))}
                </ul>
              </Tooltip>
            )}
          </div>
        </div>

        <div aria-hidden="true" {...slot("chart-axis")} className="relative col-start-2 min-w-0 pt-1.5 tabular-nums" style={{ marginLeft: headroom?.left, marginRight: headroom?.right }}>
          {isHorizontal ? (
            // 왼쪽은 칸 이름의 자리라 0을 눈금선 가운데에 두어도 넘치지 않는다.
            <AxisLabels labels={ticks} center={(tick) => toPercent(scale, scale.ticks[tick]!) / 100} before={Infinity} after={headroom?.right} />
          ) : (
            <AxisLabels labels={categories} center={center} />
          )}
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        {index !== null && active?.by === "keyboard" && `${categories[index]}: ${series.map(({ label: name, values }) => `${name} ${read(values[index])}`).join(", ")}`}
      </span>
      <ValueTable label={label} categories={categories} series={series} formatValue={formatValue} />
    </div>
  );
}

/** 스크린리더가 읽는 표. 값을 짚을 때마다 모든 행을 다시 그리지 않게 떼어 둔다. */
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

interface TooltipProps {
  area: RefObject<HTMLDivElement | null>;
  center: number;
  /** 칸 폭의 절반(0~1). */
  half: number;
  isHorizontal: boolean;
  children: ReactNode;
}

/** 짚은 칸을 가리지 않게 옆에 둔다. 가로 막대는 아래나 위에 둔다. 자리가 모자라면 차트를 벗어나지 않는 데까지만 민다. */
function Tooltip({ area, center, half, isHorizontal, children }: TooltipProps) {
  const ref = useRef<HTMLDivElement>(null);
  // 내용과 차트의 크기에 따라 자리가 달라지므로 그릴 때마다 잰다.
  useLayoutEffect(() => {
    const [tooltip, plot] = [ref.current, area.current];
    const chart = plot?.closest<HTMLElement>("[data-ui=chart]");
    if (!tooltip || !plot || !chart) return;
    const cell = plot.offsetParent as HTMLElement;
    const before = { left: cell.offsetLeft + plot.offsetLeft, top: cell.offsetTop + plot.offsetTop };
    const length = isHorizontal ? plot.offsetHeight : plot.offsetWidth;
    const size = isHorizontal ? tooltip.offsetHeight : tooltip.offsetWidth;
    const gap = isHorizontal ? 4 : 8;
    const [start, end] = [(center - half) * length - gap - size, (center + half) * length + gap];
    const [left, top] = isHorizontal
      ? [Math.min(8, chart.offsetWidth - before.left - tooltip.offsetWidth), center > 0.5 && start >= -before.top ? start : end]
      : [Math.max(-before.left, Math.min(center > 0.5 ? start : end, chart.offsetWidth - before.left - size)), 0];
    Object.assign(tooltip.style, { left: `${left}px`, top: `${top}px` });
  });
  return (
    <div
      ref={ref}
      {...slot("chart-tooltip")}
      className="ui-motion-fade pointer-events-none absolute z-10 w-max max-w-64 rounded-control-mini border border-border-subtle bg-bg-surface px-2.5 py-2 text-fg-default shadow-tooltip"
    >
      {children}
    </div>
  );
}
