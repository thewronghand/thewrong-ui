import { describe, expect, it } from "vitest";

import { createDateRules, formatDate, getInitialDay, getWeeks, moveDay, parseDate } from "./calendar-date";
import { extendRange } from "./extend-range";
import { clampMonth, compareMonths, isMonthDisabled, moveMonth, shiftMonth } from "./month-value";

const day = (value: string) => parseDate(value)!;
const move = (value: string, key: string, isShift = false) => {
  const next = moveDay(day(value), key, isShift);
  return next && formatDate(next);
};

describe("날짜 계산", () => {
  it("키마다 옮겨 갈 날을 정하고 모르는 키는 넘긴다", () => {
    expect(move("2026-12-31", "ArrowRight")).toBe("2027-01-01");
    expect(move("2026-12-01", "ArrowLeft")).toBe("2026-11-30");
    expect(move("2026-12-24", "ArrowUp")).toBe("2026-12-17");
    expect(move("2026-12-24", "ArrowDown")).toBe("2026-12-31");
    expect(move("2026-12-24", "Home")).toBe("2026-12-20");
    expect(move("2026-12-24", "End")).toBe("2026-12-26");
    expect(move("2026-12-24", "a")).toBeNull();
  });

  it("짧은 달이나 평년으로 옮기면 그달의 마지막 날로 맞춘다", () => {
    expect(move("2026-03-31", "PageUp")).toBe("2026-02-28");
    expect(move("2028-02-29", "PageDown", true)).toBe("2029-02-28");
  });

  it("min과 max를 포함해 고를 수 있고 밖은 당긴다", () => {
    const rules = createDateRules({ min: "2026-12-10", max: "2026-12-20", isDateDisabled: (date) => date === "2026-12-15" });
    const disabled = ["2026-12-09", "2026-12-10", "2026-12-15", "2026-12-20", "2026-12-21"].filter((date) => rules.isDisabled(day(date)));
    expect(disabled).toEqual(["2026-12-09", "2026-12-15", "2026-12-21"]);
    expect(rules.isOutOfRange(day("2026-12-15"))).toBe(false);
    expect(formatDate(rules.clamp(day("2020-01-01")))).toBe("2026-12-10");
    expect(formatDate(getInitialDay(day("2030-01-01"), rules))).toBe("2026-12-20");
  });

  it("없는 날짜는 제한이나 값으로 쓰지 않는다", () => {
    expect(parseDate("2026-02-30")).toBeNull();
    expect(parseDate("")).toBeNull();
    expect(createDateRules({ min: "아무 글자" }).isDisabled(day("1900-01-01"))).toBe(false);
  });

  it("일요일부터 이레씩 나눈다", () => {
    const weeks = getWeeks(day("2026-02-01"));
    expect(weeks).toHaveLength(4);
    expect(weeks.every((week) => week.length === 7 && week[0].getDay() === 0)).toBe(true);
    expect(getWeeks(day("2026-08-01"))).toHaveLength(6);
  });
});

describe("월 계산", () => {
  const december = { year: 2025, month: 12 };
  it("해를 넘겨 옮기고 순서를 비교한다", () => {
    expect(shiftMonth(december, 1)).toEqual({ year: 2026, month: 1 });
    expect(shiftMonth({ year: 2025, month: 1 }, -13)).toEqual({ year: 2023, month: 12 });
    expect(compareMonths({ year: 2026, month: 1 }, december)).toBeGreaterThan(0);
    expect(moveMonth(december, "ArrowDown")).toEqual({ year: 2026, month: 4 });
    expect(moveMonth(december, "PageUp")).toEqual({ year: 2024, month: 12 });
    expect(moveMonth(december, "Tab")).toBeNull();
  });

  it("min과 max를 포함해 고를 수 있다", () => {
    const limits = { min: { year: 2025, month: 12 }, max: { year: 2026, month: 2 } };
    expect(isMonthDisabled(december, limits)).toBe(false);
    expect(isMonthDisabled({ year: 2025, month: 11 }, limits)).toBe(true);
    expect(clampMonth({ year: 2030, month: 1 }, limits)).toEqual(limits.max);
  });
});

describe("기간", () => {
  const isEarlier = (a: number, b: number) => a < b;
  it("시작보다 앞을 고르거나 완성된 기간을 다시 고르면 시작을 바꾼다", () => {
    expect(extendRange<number>(null, null, 5, isEarlier)).toEqual([5, null]);
    expect(extendRange<number>(5, null, 3, isEarlier)).toEqual([3, null]);
    expect(extendRange<number>(5, null, 5, isEarlier)).toEqual([5, 5]);
    expect(extendRange<number>(5, null, 8, isEarlier)).toEqual([5, 8]);
    expect(extendRange<number>(5, 8, 6, isEarlier)).toEqual([6, null]);
  });
});
