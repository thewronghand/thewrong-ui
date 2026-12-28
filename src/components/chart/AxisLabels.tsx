import type { Ref } from "react";

import { cn } from "@/lib/utils";

import { pickLabels, type AxisRoom } from "./scale";
import { useSize } from "./use-plot";

/** 글자 수가 많은 순서로 몇 개. 모두 재지 않고도 가장 넓은 것을 거의 찾는다. */
export const longestTexts = (texts: readonly string[]) => [...new Set(texts)].sort((a, b) => b.length - a.length).slice(0, 5);

/** 보이지 않게 겹쳐 두어 가장 넓은 글자만큼 자리를 차지한다. `className`으로 줄이거나 자리에서 뺀다. */
export function Sizer({ texts, sizerRef, className }: { texts: readonly string[]; sizerRef?: Ref<HTMLSpanElement>; className?: string }) {
  return (
    <span ref={sizerRef} className={cn("invisible inline-grid whitespace-nowrap", className)}>
      {texts.map((text) => <span key={text} className="truncate [grid-area:1/1]">{text || "\u00a0"}</span>)}
    </span>
  );
}

const PLACE = { start: "left-0", center: "-translate-x-1/2", end: "right-0" };

/** 가로로 늘어놓은 축의 글자. 겹치면 일정한 간격으로 솎는다. */
export function AxisLabels({ labels, center, before, after }: { labels: readonly string[]; center: (index: number) => number } & Pick<AxisRoom, "before" | "after">) {
  const row = useSize<HTMLDivElement>();
  const label = useSize<HTMLSpanElement>();
  return (
    <div ref={row.ref} className="relative flex">
      <Sizer texts={longestTexts(labels)} sizerRef={label.ref} className="max-w-32" />
      {pickLabels(labels.length, (index) => center(index) * row.width, { size: row.width, labelSize: label.width, before, after }).map(({ index, align }) => (
        <span
          key={index}
          className={cn("absolute top-0 max-w-32 truncate", PLACE[align])}
          style={align === "center" ? { left: `${center(index) * 100}%` } : undefined}
        >
          {labels[index]}
        </span>
      ))}
    </div>
  );
}
