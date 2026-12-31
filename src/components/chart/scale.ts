export interface Scale {
  min: number;
  max: number;
  /** 아래에서 위로. */
  ticks: number[];
}

const STEPS = [1, 2, 2.5, 5, 10];

/** 1, 2, 2.5, 5의 배수로 끊은 눈금. 모든 값이 축 안에 들어온다. */
export function niceScale(values: readonly number[], targetCount: number): Scale {
  let min = Math.min(...minMax(values));
  let max = Math.max(...minMax(values));
  // 0.1 + 0.2와 0.3처럼 계산 오차만큼만 다른 값은 같은 값으로 본다.
  if (max - min <= Math.max(Math.abs(min), Math.abs(max)) * 1e-12) {
    if (min === 0) max = 1;
    else [min, max] = [Math.min(0, min), Math.max(0, max)];
  }
  const raw = (max - min) / Math.max(1, targetCount);
  const power = 10 ** Math.floor(Math.log10(raw));
  let step = power * STEPS.find((candidate) => candidate * power >= raw * 0.999)!;
  // 사람 수처럼 정수만 있는 값에 0.5나 2.5 눈금을 긋지 않는다.
  if (!Number.isInteger(step) && values.every(Number.isInteger)) step = step < 1 ? 1 : step * 2;

  // 2.5처럼 한 자리 더 쓰는 간격까지 담는다.
  const digits = 1 - Math.floor(Math.log10(step));
  const first = Math.floor(min / step + 1e-9);
  const last = Math.ceil(max / step - 1e-9);
  const ticks = Array.from({ length: last - first + 1 }, (_, index) => toDecimals((first + index) * step, digits));
  return { min: ticks[0]!, max: ticks[ticks.length - 1]!, ticks };
}

/** 세로로 늘어놓은 눈금 사이의 거리(px). */
export const TICK_GAP = 44;

/** 축의 길이에 맞춘 눈금 수. `gap`은 눈금 사이에 두려는 거리(px)다. 아직 재지 않았으면 4개로 그린다. */
export const countTicks = (length: number, gap: number) => (length <= 0 ? 4 : Math.min(6, Math.max(2, Math.floor(length / gap))));

/** 값이 아주 많아도 인자 개수 제한에 걸리지 않게 직접 훑는다. */
export function minMax(values: readonly number[]): [min: number, max: number] {
  if (values.length === 0) return [0, 0];
  let min = Infinity;
  let max = -Infinity;
  for (const value of values) {
    if (value < min) min = value;
    if (value > max) max = value;
  }
  return [min, max];
}

const toDecimals = (value: number, digits: number) => Number(value.toFixed(Math.min(100, Math.max(0, digits)))) || 0;

/** 소수 자릿수. 1e-9처럼 적히는 수도 센다. */
function countDecimals(value: number): number {
  const [digits = "", exponent = "0"] = String(value).split("e");
  return Math.max(0, (digits.split(".")[1] ?? "").length - Number(exponent));
}

/** 합. 0.1 + 0.2 같은 꼬리가 남지 않게, 더한 수들의 소수 자리까지만 남긴다. */
export const sum = (values: readonly number[]) => toDecimals(values.reduce((total, value) => total + value, 0), Math.max(0, ...values.map(countDecimals)));

/** 축에서의 자리(0~100). */
export const toPercent = (scale: Scale, value: number) => ((value - scale.min) / (scale.max - scale.min)) * 100;

export function toNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/** 비율의 글자. 0이나 전부가 아닌데 0%나 100%로 보이지 않게 한다. */
export function formatPercent(share: number): string {
  const rounded = Math.round(share * 100);
  if (rounded === 0 && share > 0) return "<1%";
  if (rounded === 100 && share < 1) return ">99%";
  return `${rounded}%`;
}

export interface AxisLabel {
  index: number;
  /** 축 밖으로 넘치지 않게 맞출 쪽. */
  align: "start" | "center" | "end";
}

export interface AxisRoom {
  /** 축의 크기(px). */
  size: number;
  /** 가장 넓은 이름의 크기(px). */
  labelSize: number;
  /** 축의 양 끝 밖으로 나가도 되는 만큼(px). */
  before?: number;
  after?: number;
}

const LABEL_GAP = 12;

/**
 * 겹치지 않게 솎은 칸 이름. `center`는 칸의 자리(px)다.
 * 앞에서부터 일정한 간격으로 고르고, 끝에 붙인 마지막 이름이 앞 이름과 겹치면 뺀다.
 */
export function pickLabels(count: number, center: (index: number) => number, { size, labelSize, before = 0, after = 0 }: AxisRoom): AxisLabel[] {
  if (size === 0) return Array.from({ length: count }, (_, index) => ({ index, align: "center" }));
  const spacing = count > 1 ? center(1) - center(0) : size;
  const alignAt = (index: number): AxisLabel["align"] => {
    const start = center(index) - labelSize / 2;
    return start < -before ? "start" : start + labelSize > size + after + 0.5 ? "end" : "center";
  };
  // 첫 이름을 앞에 붙이면 다음 이름과 그만큼 가까워진다.
  const needed = labelSize + LABEL_GAP + (alignAt(0) === "start" ? labelSize / 2 - center(0) : 0);
  const step = Math.max(1, Math.ceil(needed / spacing));
  const labels: AxisLabel[] = [];
  let previousEnd = -Infinity;
  for (let index = 0; index < count; index += step) {
    const align = alignAt(index);
    const left = align === "start" ? 0 : align === "end" ? size - labelSize : center(index) - labelSize / 2;
    if (align === "end" && left < previousEnd + LABEL_GAP / 2) break;
    labels.push({ index, align });
    previousEnd = left + labelSize;
  }
  return labels;
}
