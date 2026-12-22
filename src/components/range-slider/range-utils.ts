import { normalizeSliderValue } from "@/components/slider/utils";

export type RangeValue = [number, number];

export interface RangeLimits {
  min: number;
  max: number;
  step: number;
  /** 두 값의 최소 간격. */
  minGap: number;
}

/** 두 값을 범위와 step에 맞추고 작은 쪽을 앞에 둔다. */
export function normalizeRange([start, end]: RangeValue, { min, max, step }: Omit<RangeLimits, "minGap">): RangeValue {
  const a = normalizeSliderValue(start, min, max, step);
  const b = normalizeSliderValue(end, min, max, step);
  return a <= b ? [a, b] : [b, a];
}

/** 한쪽 손잡이를 옮긴다. 다른 쪽을 넘지 않고 `minGap`만큼 앞에서 멈춘다. */
export function moveThumb(value: RangeValue, thumb: 0 | 1, next: number, { min, max, step, minGap }: RangeLimits): RangeValue {
  const limited = thumb === 0 ? Math.min(next, value[1] - minGap) : Math.max(next, value[0] + minGap);
  const moved = normalizeSliderValue(limited, min, max, step);
  return thumb === 0 ? [Math.min(moved, value[1]), value[1]] : [value[0], Math.max(moved, value[0])];
}

/** 누른 값에 가까운 손잡이. 두 손잡이가 겹쳐 있으면 누른 쪽으로 움직일 수 있는 것을 고른다. */
export function nearestThumb([start, end]: RangeValue, target: number): 0 | 1 {
  if (start === end) return target < start ? 0 : 1;
  return Math.abs(target - start) <= Math.abs(target - end) ? 0 : 1;
}
