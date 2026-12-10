import { type ReactNode, type RefObject, useLayoutEffect, useRef } from "react";

import { Portal } from "@/lib/Portal";

const GAP = 6;
const VIEWPORT_PADDING = 8;

interface SliderValueTooltipProps {
  anchor: RefObject<HTMLInputElement | null>;
  /** 입력 왼쪽 끝에서 잰 가리킬 지점(px)을 입력 폭으로 구한다. */
  offsetAt: (width: number) => number;
  children: ReactNode;
}

/**
 * 슬라이더 위 한 지점을 가리키는 값 표시.
 * Tooltip은 트리거 전체를 기준으로 떠서 움직이는 지점을 따라가지 못하므로 따로 둔다.
 * `@floating-ui/react`는 optional peer라, Slider만 쓰는 소비자가 설치하지 않아도 되게 위치를 직접 계산한다.
 */
function SliderValueTooltipContent({ anchor, offsetAt, children }: SliderValueTooltipProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const place = () => {
      const tooltip = ref.current;
      const input = anchor.current;
      if (!tooltip || !input) return;
      const rect = input.getBoundingClientRect();
      const { width, height } = tooltip.getBoundingClientRect();
      const center = rect.left + offsetAt(rect.width);
      const left = Math.max(VIEWPORT_PADDING, Math.min(center - width / 2, window.innerWidth - width - VIEWPORT_PADDING));
      const above = rect.top - height - GAP;
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${above < VIEWPORT_PADDING ? rect.bottom + GAP : above}px`;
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
      className="z-floating pointer-events-none fixed left-0 top-0 whitespace-nowrap rounded-tooltip bg-bg-tooltip px-2 py-1 text-xs tabular-nums text-fg-tooltip"
    >
      {children}
    </div>
  );
}

export function SliderValueTooltip(props: SliderValueTooltipProps) {
  return (
    <Portal>
      <SliderValueTooltipContent {...props} />
    </Portal>
  );
}
