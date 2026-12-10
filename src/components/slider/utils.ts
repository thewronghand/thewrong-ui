import type { CSSProperties } from "react";

function decimalPlaces(value: number): number {
  const [coefficient, exponent = "0"] = String(value).toLowerCase().split("e");
  return Math.max(0, (coefficient.split(".")[1]?.length ?? 0) - Number(exponent));
}

/** 범위의 시작을 기준으로 step에 맞추고, 부동소수 오차를 제거한다. */
export function normalizeSliderValue(value: number, min: number, max: number, step: number): number {
  if (max <= min) return min;
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
  const rawSteps = (value - min) / safeStep;
  const maxSteps = Math.floor((max - min) / safeStep + 1e-10);
  const steps = Math.min(maxSteps, Math.max(0, Math.round(rawSteps + 1e-10)));
  const places = Math.min(12, Math.max(decimalPlaces(min), decimalPlaces(safeStep)));
  return Number((min + steps * safeStep).toFixed(places));
}

export function sliderPercent(value: number, min: number, max: number): number {
  if (max <= min) return 0;
  return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
}

/** 네이티브 thumb의 지름(px). 테두리를 포함한 값이며 component-utils.css의 `.ui-slider` thumb와 같다. */
const THUMB_SIZE = 16;
/** 스냅 지점의 자력 범위(px). 값이 아니라 화면 거리라 범위나 폭이 달라도 손에 걸리는 정도가 같다. */
const SNAP_DISTANCE = 5;
const MARK_WIDTH = 2;

/** 트랙이 그려지는 상자. width는 확대(transform·zoom)와 무관한 CSS px, left·scale은 화면 px로 바꿀 때 쓴다. */
export function sliderBox(input: HTMLInputElement): { left: number; width: number; scale: number } {
  const rect = input.getBoundingClientRect();
  const style = getComputedStyle(input);
  const scale = rect.width / input.offsetWidth || 1;
  const paddingLeft = parseFloat(style.paddingLeft);
  return {
    left: rect.left + (input.clientLeft + paddingLeft) * scale,
    width: input.clientWidth - paddingLeft - parseFloat(style.paddingRight),
    scale,
  };
}

/** thumb 중심이 움직이는 구간의 폭. 네이티브 range는 양 끝에서 thumb 반지름만큼 안쪽으로 들어온다. */
function travel(width: number): number {
  return Math.max(1, width - THUMB_SIZE);
}

/** 값에 해당하는 thumb 중심의 x 좌표(트랙 상자 왼쪽 끝 기준 px). */
export function sliderOffset(value: number, min: number, max: number, width: number): number {
  return THUMB_SIZE / 2 + (sliderPercent(value, min, max) / 100) * travel(width);
}

/** x 좌표(트랙 상자 왼쪽 끝 기준 px)에서 thumb가 가리킬 값. */
export function sliderValueAt(offset: number, min: number, max: number, step: number, width: number): number {
  const ratio = Math.min(1, Math.max(0, (offset - THUMB_SIZE / 2) / travel(width)));
  return normalizeSliderValue(min + ratio * (max - min), min, max, step);
}

/** 화면에서 SNAP_DISTANCE 이내인 가장 가까운 스냅 지점. 없으면 값을 그대로 돌려준다. */
export function snapSliderValue(value: number, points: readonly number[], min: number, max: number, width: number): number {
  const offset = sliderOffset(value, min, max, width);
  let nearest = value;
  let distance = SNAP_DISTANCE;
  for (const point of points) {
    if (point < min || point > max) continue;
    const gap = Math.abs(sliderOffset(point, min, max, width) - offset);
    if (gap <= distance) {
      nearest = point;
      distance = gap;
    }
  }
  return nearest;
}

/** 스냅 지점마다 트랙 위아래로 보이는 눈금을 입력의 배경으로 그린다. 색은 `.ui-slider`의 `--slider-mark`다. */
export function sliderMarks(points: readonly number[], min: number, max: number): CSSProperties {
  const visible = points.filter((point) => point >= min && point <= max);
  if (visible.length === 0) return {};
  return {
    backgroundImage: visible.map(() => "linear-gradient(var(--slider-mark), var(--slider-mark))").join(", "),
    backgroundPosition: visible
      .map((point) => {
        const ratio = sliderPercent(point, min, max) / 100;
        // 배경 위치의 %는 (입력 폭 - 눈금 폭) 기준이라, thumb 중심 기준으로 맞추는 px 보정을 더한다.
        const shift = (THUMB_SIZE - MARK_WIDTH) * (0.5 - ratio);
        return `calc(${Number((ratio * 100).toFixed(4))}% + ${Number(shift.toFixed(3))}px) center`;
      })
      .join(", "),
    backgroundSize: `${MARK_WIDTH}px 12px`,
    backgroundRepeat: "no-repeat",
    backgroundOrigin: "content-box",
  };
}
