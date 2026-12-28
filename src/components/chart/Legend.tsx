import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

import { colorName, markStyle, type SeriesValues } from "./series";
import type { ChartColor } from "./types";

/** 이름 옆에 붙는 색 표시. */
export function Swatch({ color, shape, className }: { color: ChartColor; shape: "square" | "line"; className?: string }) {
  return (
    <span
      aria-hidden="true"
      {...slot("chart-swatch", { color: colorName(color), shape })}
      style={markStyle(color)}
      className={cn("ui-chart-mark inline-block w-2.5 shrink-0", shape === "line" ? "h-(--chart-line-width)" : "h-2.5 rounded-[min(2px,var(--radius-control-mini))]", className)}
    />
  );
}

/** 스크린리더에는 숨긴 표가 계열 이름을 읽어 주므로 감춘다. */
export function Legend({ series, shape }: { series: readonly SeriesValues[]; shape: "square" | "line" }) {
  return (
    <ul {...slot("chart-legend")} aria-hidden="true" className="mb-1 flex shrink-0 flex-wrap gap-x-4 gap-y-1 text-xs text-fg-muted">
      {series.map(({ key, label, color }) => (
        <li key={key} className="flex min-w-0 items-center gap-1.5">
          <Swatch color={color} shape={shape} />
          <span className="truncate">{label}</span>
        </li>
      ))}
    </ul>
  );
}
