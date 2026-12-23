export interface MonthValue {
  year: number;
  month: number;
}

/** 고를 수 있는 월의 범위. */
export interface MonthLimits {
  /** 고를 수 있는 가장 이른 월. */
  min?: MonthValue;
  /** 고를 수 있는 가장 늦은 월. */
  max?: MonthValue;
}

/** a가 앞이면 음수, 같으면 0, 뒤면 양수. */
export function compareMonths(a: MonthValue, b: MonthValue): number {
  return a.year * 12 + a.month - (b.year * 12 + b.month);
}

export function shiftMonth({ year, month }: MonthValue, amount: number): MonthValue {
  const total = year * 12 + month - 1 + amount;
  return { year: Math.floor(total / 12), month: (((total % 12) + 12) % 12) + 1 };
}

export function clampMonth(value: MonthValue, { min, max }: MonthLimits): MonthValue {
  if (min && compareMonths(value, min) < 0) return min;
  if (max && compareMonths(value, max) > 0) return max;
  return value;
}

export const isMonthDisabled = (value: MonthValue, limits: MonthLimits) => clampMonth(value, limits) !== value;

export const toMonthValue = (day: Date): MonthValue => ({ year: day.getFullYear(), month: day.getMonth() + 1 });

/** 키를 눌렀을 때 옮겨 갈 월. 한 줄에 네 달씩 놓인다. 이동하는 키가 아니면 null. */
export function moveMonth(value: MonthValue, key: string): MonthValue | null {
  switch (key) {
    case "ArrowLeft":
      return shiftMonth(value, -1);
    case "ArrowRight":
      return shiftMonth(value, 1);
    case "ArrowUp":
      return shiftMonth(value, -4);
    case "ArrowDown":
      return shiftMonth(value, 4);
    case "Home":
      return { ...value, month: 1 };
    case "End":
      return { ...value, month: 12 };
    case "PageUp":
      return { ...value, year: value.year - 1 };
    case "PageDown":
      return { ...value, year: value.year + 1 };
    default:
      return null;
  }
}
