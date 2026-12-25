import { describe, expect, it } from "vitest";

import { en } from "./en";
import { ko } from "./ko";

describe("컴포넌트가 쓰는 글", () => {
  it("영어는 수에 맞춰 복수로 적는다", () => {
    expect([en.optionCount(1), en.optionCount(2), en.optionCount(1200)]).toEqual(["1 option", "2 options", "1,200 options"]);
    expect([en.toggleColumns(1, true), en.toggleColumns(3, false)]).toEqual(["Show 1 column", "Hide 3 columns"]);
  });

  it("날짜는 1부터 세는 달과 일요일이 0인 요일을 받는다", () => {
    expect([en.dayName(2026, 12, 25, 5), ko.dayName(2026, 12, 25, 5)]).toEqual(["Friday, December 25, 2026", "2026년 12월 25일 금요일"]);
    expect([en.monthTitle(2026, 1), ko.monthTitle(2026, 1)]).toEqual(["January 2026", "2026. 01."]);
  });

  it("합계의 단위는 한국어에서만 기본으로 붙는다", () => {
    expect([en.summaryTotal(1234, ""), en.summaryTotal(89, "MID"), en.summaryTotal(89, "", "people")]).toEqual(["Total: 1,234", "MID: 89", "Total: 89 people"]);
    expect([ko.summaryTotal(1234, ""), ko.summaryTotal(89, "MID"), ko.summaryTotal(89, "", "명")]).toEqual(["총 1,234건", "총 MID 89건", "총 89명"]);
  });

  it("영어 사전에 한글이 섞이지 않는다", () => {
    const texts = Object.values(en).flatMap((value) => (typeof value === "function" ? (value as (...args: number[]) => string)(1, 1, 1, 1) : value)) as string[];
    expect(texts.filter((text) => /[가-힣]/.test(text))).toEqual([]);
  });
});
