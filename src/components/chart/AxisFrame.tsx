import { useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref } from "react";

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
  plotRef: Ref<HTMLDivElement>;
  /** 막대 끝의 값처럼 그림 밖으로 나가는 것의 자리(px). */
  headroom?: { top?: number; bottom?: number; left?: number; right?: number };
  /** 처음 나타날 때 드러나기 시작하는 자리. `clip-path`의 `inset()`에 넣는다. */
  revealFrom: string;
  formatValue: (value: number) => string;
  formatTick: (value: number) => string;
  children: ReactNode;
}

const EMPTY_VALUE = "–";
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

  const read = (value: number | null | undefined) => (value == null ? EMPTY_VALUE : formatValue(value));
  const ticks = scale.ticks.map(formatTick);
  const names = isHorizontal ? categories : ticks;

  return (
    <div {...slot("chart", { type })} {...props} ref={rootRef} className={cn("flex w-full min-w-0 flex-col text-xs text-fg-muted", className)} style={{ height, ...style }}>
      {series.length > 1 && <Legend series={series} shape={isBand ? "square" : "line"} />}
      <div
        className="grid min-h-0 flex-1 grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-x-2"
        style={{ paddingTop: headroom?.top ?? 8, paddingRight: headroom?.right }}
      >
        <div aria-hidden="true" {...slot("chart-axis")} className="relative max-w-32 tabular-nums" style={{ marginBottom: headroom?.bottom, marginRight: headroom?.left }}>
          <Sizer texts={longestTexts(names)} isRow={false} />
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
          className={cn("relative min-w-0 rounded-control-mini outline-none focus-visible:ring-2 focus-visible:ring-focus-primary", !isHorizontal && "touch-pan-y")}
          style={{ marginBottom: headroom?.bottom, marginLeft: headroom?.left }}
        >
          <div ref={plotRef} className="absolute inset-0" />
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
            <div {...slot("chart-tooltip")} className="ui-motion-fade pointer-events-none absolute z-10 w-max max-w-64 rounded-control-mini border border-border-subtle bg-bg-surface px-2.5 py-2 text-fg-default shadow-tooltip" style={tooltipPlace(center(index), isBand ? 0.5 / count : 0, isHorizontal)}>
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
            </div>
          )}
        </div>

        <div aria-hidden="true" {...slot("chart-axis")} className="relative col-start-2 min-w-0 pt-1.5 tabular-nums" style={{ marginLeft: headroom?.left }}>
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
                {series.map(({ key, values }) => <td key={key}>{read(values[row])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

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

/** 짚은 칸을 가리지 않게 넓은 쪽 옆에 둔다. 가로 막대는 위나 아래에 둔다. */
function tooltipPlace(center: number, half: number, isHorizontal: boolean): CSSProperties {
  const isFirstHalf = center < 0.5;
  const offset = `calc(${(isFirstHalf ? center + half : 1 - center + half) * 100}% + ${isHorizontal ? 4 : 8}px)`;
  if (isHorizontal) return isFirstHalf ? { left: 8, top: offset } : { left: 8, bottom: offset };
  return isFirstHalf ? { top: 0, left: offset } : { top: 0, right: offset };
}
