import {
  addDays,
  addMonths,
  addYears,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isValid,
  parseISO,
  startOfMonth,
  startOfToday,
  startOfWeek,
} from "date-fns";

/** 고를 수 있는 날짜의 범위. 날짜는 모두 `yyyy-MM-dd`로 적는다. */
export interface DateLimits {
  /** 고를 수 있는 가장 이른 날(yyyy-MM-dd). */
  min?: string;
  /** 고를 수 있는 가장 늦은 날(yyyy-MM-dd). */
  max?: string;
  /** 고를 수 없는 날이면 true를 돌려준다. 날짜는 yyyy-MM-dd로 받는다. */
  isDateDisabled?: (date: string) => boolean;
}

export const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export const formatDate = (day: Date) => format(day, "yyyy-MM-dd");

/** 빈 값이나 없는 날짜면 null. */
export function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const day = parseISO(value);
  return isValid(day) ? day : null;
}

export interface DateRules {
  min: Date | null;
  max: Date | null;
  /** min과 max 사이로 당긴다. */
  clamp: (day: Date) => Date;
  isOutOfRange: (day: Date) => boolean;
  isDisabled: (day: Date) => boolean;
}

export function createDateRules({ min: minValue, max: maxValue, isDateDisabled }: DateLimits): DateRules {
  const min = parseDate(minValue);
  const max = parseDate(maxValue);
  const isOutOfRange = (day: Date) => Boolean((min && isBefore(day, min)) || (max && isAfter(day, max)));
  return {
    min,
    max,
    clamp: (day) => (min && isBefore(day, min) ? min : max && isAfter(day, max) ? max : day),
    isOutOfRange,
    isDisabled: (day) => isOutOfRange(day) || Boolean(isDateDisabled?.(formatDate(day))),
  };
}

/** 달력을 열 때 포커스할 날. */
export const getInitialDay = (selected: Date | null, { clamp }: DateRules) => clamp(selected ?? startOfToday());

/** 달력에서 키를 눌렀을 때 옮겨 갈 날. 이동하는 키가 아니면 null. */
export function moveDay(day: Date, key: string, isShift: boolean): Date | null {
  switch (key) {
    case "ArrowLeft":
      return addDays(day, -1);
    case "ArrowRight":
      return addDays(day, 1);
    case "ArrowUp":
      return addDays(day, -7);
    case "ArrowDown":
      return addDays(day, 7);
    case "Home":
      return startOfWeek(day);
    case "End":
      return addDays(startOfWeek(day), 6);
    case "PageUp":
      return isShift ? addYears(day, -1) : addMonths(day, -1);
    case "PageDown":
      return isShift ? addYears(day, 1) : addMonths(day, 1);
    default:
      return null;
  }
}

/** 한 달을 일요일부터 시작하는 주로 나눈다. 앞뒤 달의 날이 섞인다. */
export function getWeeks(month: Date): Date[][] {
  const days = eachDayOfInterval({ start: startOfWeek(startOfMonth(month)), end: endOfWeek(endOfMonth(month)) });
  return Array.from({ length: days.length / 7 }, (_, week) => days.slice(week * 7, week * 7 + 7));
}

/** 시작만 골랐으면 끝을 잇고, 다 골랐거나 시작보다 앞을 고르면 새로 시작한다. */
export function extendRange<T>(from: T | null, to: T | null, next: T, isEarlier: (a: T, b: T) => boolean): [T, T | null] {
  return from === null || to !== null || isEarlier(next, from) ? [next, null] : [from, next];
}
