// ── 시맨틱 토큰 유틸리티만 사용. 프리미티브 직참조 금지. dark: variant 금지. ───

import type { CSSProperties } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";
import type { LevelMeterProps } from "./types";
import { litSegments, segmentTone, type SegmentTone } from "./utils";

const TONE_CLASS: Record<SegmentTone, string> = { normal: "bg-success", warning: "bg-warning", danger: "bg-error" };

/**
 * LevelMeter — 마이크 입력처럼 계속 오르내리는 크기를 칸으로 보여 주는 미터.
 *
 * 끝이 있는 작업의 진행률은 `Progress`를 쓴다 — 이 컴포넌트는 지금 크기만
 * 나타내고 완료를 뜻하지 않는다.
 *
 * 색 구간은 고정한다(80%까지 보통, 95%까지 주의, 그 위는 위험) — 쓰는 곳마다
 * 색의 뜻이 달라지지 않게 하기 위함이다. 구간을 옮기려면 `value` 변환을 바꾼다.
 *
 * 칸 모서리는 `--radius-level-meter` 토큰을 따른다. 전체는 테마에서, 한 곳만은
 * `style`에 이 변수를 넘겨 바꾼다.
 *
 * 접근성: `role="meter"`로 값과 범위를 알린다.
 */
export function LevelMeter({
  value,
  segments = 24,
  className,
  style,
  ...rest
}: LevelMeterProps) {
  const lit = litSegments(value, segments);
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div
      {...slot("level-meter")}
      role="meter"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("flex h-4 w-full gap-0.5", className)}
      style={{ ...style, "--level-value": clamped / 100, "--segment-count": segments } as CSSProperties}
      {...rest}
    >
      {Array.from({ length: segments }, (_, index) => {
        const tone = segmentTone(index, segments);
        return (
          <span
            key={index}
            {...slot("level-meter-segment", { lit: index < lit, tone })}
            data-lit={index < lit || undefined}
            className={cn(
              "min-w-0 flex-1 rounded-level-meter transition-colors duration-[calc(100ms*var(--motion-scale))] motion-reduce:transition-none",
              index < lit ? TONE_CLASS[tone] : "bg-bg-muted",
            )}
            style={{ "--segment-index": index } as CSSProperties}
          />
        );
      })}
    </div>
  );
}
