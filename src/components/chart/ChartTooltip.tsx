import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";

import { slot } from "@/components/_shared/slot";
import { Portal } from "@/lib/Portal";

interface ChartTooltipProps {
  area: RefObject<HTMLDivElement | null>;
  center: number;
  /** 칸 폭의 절반(0~1). */
  half: number;
  isHorizontal: boolean;
  children: ReactNode;
}

/** 칸과 툴팁 사이, 화면 끝과 툴팁 사이(px). */
const GAP = 8;

/**
 * 짚은 칸을 가리지 않게 옆에 둔다. 가로 막대는 아래나 위에 둔다. 자리가 모자라면 화면을 벗어나지 않는 데까지만 민다.
 * 대화상자나 카드가 넘친 것을 잘라도 보이게 차트 밖에 그린다. 스크린리더에는 표와 라이브 영역이 읽어 준다.
 */
function TooltipContent({ area, center, half, isHorizontal, children }: ChartTooltipProps) {
  const ref = useRef<HTMLDivElement>(null);
  // 내용과 차트의 크기에 따라 자리가 달라지므로 그릴 때마다 잰다.
  useLayoutEffect(() => {
    const place = () => {
      const [tooltip, plot] = [ref.current, area.current?.getBoundingClientRect()];
      if (!tooltip || !plot) return;
      const { offsetWidth: width, offsetHeight: height } = tooltip;
      const [from, length, size, screen] = isHorizontal ? [plot.top, plot.height, height, window.innerHeight] : [plot.left, plot.width, width, window.innerWidth];
      const [before, after] = [from + (center - half) * length - GAP - size, from + (center + half) * length + GAP];
      const [fitsBefore, fitsAfter] = [before >= GAP, after + size <= screen - GAP];
      const main = fitsBefore && (center > 0.5 || !fitsAfter) ? before : after;
      const inside = (value: number, own: number, limit: number) => Math.max(GAP, Math.min(value, limit - own - GAP));
      tooltip.style.left = `${inside(isHorizontal ? plot.left + GAP : main, width, window.innerWidth)}px`;
      tooltip.style.top = `${inside(isHorizontal ? main : plot.top, height, window.innerHeight)}px`;
      // 차트가 화면 밖으로 밀려나면 화면 끝에 홀로 남지 않게 숨긴다.
      tooltip.style.visibility = plot.bottom < 0 || plot.top > window.innerHeight ? "hidden" : "";
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  });
  return (
    <div
      ref={ref}
      aria-hidden="true"
      {...slot("chart-tooltip")}
      className="ui-motion-fade z-floating pointer-events-none fixed left-0 top-0 w-max max-w-[min(16rem,calc(100vw-1rem))] rounded-control-mini border border-border-subtle bg-bg-surface px-2.5 py-2 text-xs text-fg-default shadow-tooltip"
    >
      {children}
    </div>
  );
}

export function ChartTooltip(props: ChartTooltipProps) {
  return (
    <Portal>
      <TooltipContent {...props} />
    </Portal>
  );
}
