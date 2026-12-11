import {
  expandScientific,
  scaledBound,
  scaledInput,
} from "./decimal-validation";

function formatScaled(scaled: bigint, places: number) {
  const digits = String(scaled < 0n ? -scaled : scaled).padStart(
    places + 1,
    "0",
  );
  const integer = digits.slice(0, digits.length - places);
  const fraction = digits.slice(digits.length - places).replace(/0+$/, "");
  return `${scaled < 0n ? "-" : ""}${integer}${fraction && `.${fraction}`}`;
}

const DECIMAL_TEXT = /^-?\d*\.?\d*$/;

/** 초안에 `step`을 `count`번(음수면 빼기) 더하고 범위로 자른 문자열. 빈 값과 "-"는 0에서 시작한다.
 * 소수 오차가 없도록 `decimalPlaces` 자릿수의 정수로 계산하며, 그보다 작은 단위는 버린다.
 * 범위 밖 초안은 방향과 상관없이 가까운 경계가 되고, 숫자로 읽을 수 없거나
 * 이미 완성된 초안의 크기가 그대로면 undefined다. */
export function stepDecimal(
  draft: string,
  step: number,
  count: number,
  {
    decimalPlaces,
    allowNegative,
    min,
    max,
  }: {
    decimalPlaces: number;
    allowNegative: boolean;
    min?: number;
    max?: number;
  },
): string | undefined {
  const base = expandScientific(draft);
  const unit = expandScientific(String(step));
  if (!DECIMAL_TEXT.test(base) || !DECIMAL_TEXT.test(unit)) return undefined;
  const places = Math.max(0, Math.floor(decimalPlaces));
  const lowest = scaledBound(min, places, "min");
  const highest = scaledBound(max, places, "max");
  const start = scaledInput(base, places);
  let next = start + scaledInput(unit, places) * BigInt(count);
  if (highest !== undefined && next > highest) next = highest;
  if (lowest !== undefined && next < lowest) next = lowest;
  if (!allowNegative && next < 0n) next = 0n;
  if (next === start && /\d$/.test(draft)) return undefined;
  return formatScaled(next, places);
}
