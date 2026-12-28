// ── 시맨틱 토큰 유틸리티만 사용. 프리미티브 직참조 금지. dark: variant 금지. ───

import { useLayoutEffect, useRef, type CSSProperties } from "react";

import { slot } from "@/components/_shared/slot";
import { useOffscreen } from "@/components/_shared/use-offscreen";
import { cn } from "@/lib/utils";
import type { ProgressProps, ProgressSize } from "./types";

// 리터럴 Record로만 — 템플릿 문자열 조합 금지 (Tailwind 스캔 불가).
const PROGRESS_TRACK_SIZE_CLASS: Record<ProgressSize, string> = {
  small: "h-1.5",
  medium: "h-2.5",
};

/** 이 시간(ms) 넘게 그대로면 멈춘 것으로 본다. */
const PAUSE_MS = 600;

/**
 * 멈춰 있던 값이 다시 늘면 출발한 자리와 `data-resumed`를 적는다. 테마가 다시 흐르기 시작하는 움직임을 여기에 건다.
 * `jelly`만 쓰는 연출이라 공개 이름으로 적어 두지 않았다.
 * a와 b를 번갈아 붙여야 두 번째부터도 애니메이션이 처음부터 돈다.
 */
function useResumed(value: number | undefined) {
  const ref = useRef<HTMLDivElement>(null);
  const lastRef = useRef<{ value: number; since: number } | null>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    const last = lastRef.current;
    if (!root || value === last?.value) return;
    const now = performance.now();
    lastRef.current = value === undefined ? null : { value, since: now };
    if (value === undefined || !last || value < last.value) {
      root.removeAttribute("data-resumed");
      root.style.removeProperty("--progress-resumed-from");
    } else if (last.value > 0 && now - last.since > PAUSE_MS) {
      root.style.setProperty("--progress-resumed-from", String(last.value / 100));
      root.dataset.resumed = root.dataset.resumed === "a" ? "b" : "a";
    }
  }, [value]);
  return ref;
}

/**
 * Progress — 결정형 또는 불확정 진행률 바 원자.
 *
 * `value`는 0~100 스케일이다. 서버 계약이 0~1(비율)을 내려주는 도메인이
 * 있더라도 이 컴포넌트에는 항상 0~100으로 변환해 넘긴다 — 컴포넌트가
 * 스케일을 추측하지 않는다.
 *
 * 접근성: `role="progressbar"`를 유지한다. 결정형은 값과 범위를 알리고,
 * 불확정형은 값과 범위를 생략한다. 움직임 감소 설정에서는 정적으로 표시한다.
 */
export function Progress({
  value,
  size = "medium",
  className,
  style,
  ...rest
}: ProgressProps) {
  const clamped =
    value === undefined ? undefined : Math.min(100, Math.max(0, value));
  const ref = useResumed(clamped);
  useOffscreen(ref);

  return (
    <div
      ref={ref}
      {...slot("progress", { size, indeterminate: clamped === undefined })}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={clamped === undefined ? undefined : 0}
      aria-valuemax={clamped === undefined ? undefined : 100}
      className={cn(
        "w-full overflow-hidden rounded-full bg-bg-subtle",
        PROGRESS_TRACK_SIZE_CLASS[size],
        className,
      )}
      style={clamped === undefined ? style : ({ ...style, "--progress-value": clamped / 100 } as CSSProperties)}
      {...rest}
    >
      <div
        {...slot("progress-bar")}
        className={cn(
          "h-full rounded-full bg-primary-fg",
          clamped === undefined
            ? "progress-indeterminate"
            : "transition-[width] duration-control ease-out motion-reduce:transition-none",
        )}
        style={clamped === undefined ? undefined : { width: `${clamped}%` }}
      />
    </div>
  );
}
