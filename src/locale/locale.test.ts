import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { LocaleProvider } from "@/components/locale-provider";
import { NumberInput } from "@/components/number-input";
import { ColumnPresetSelector } from "@/components/table";

import { en } from "./en";
import { ko } from "./ko";

const render = (element: ReactElement, isKorean: boolean) =>
  renderToStaticMarkup(isKorean ? createElement(LocaleProvider, { messages: ko, children: element }) : element);

describe("컴포넌트가 쓰는 글", () => {
  it("이름을 넣은 글은 언어마다 어순이 다르다", () => {
    const names = (label: string | undefined, isKorean: boolean) =>
      [...render(createElement(NumberInput, { "aria-label": label }), isKorean).matchAll(/<button[^>]* aria-label="([^"]+)"/g)].map(([, name]) => name).sort();
    expect(names("quantity", false)).toEqual(["Decrease quantity", "Increase quantity"]);
    expect(names(undefined, false)).toEqual(["Decrease", "Increase"]);
    expect(names("수량", true)).toEqual(["수량 늘리기", "수량 줄이기"]);
  });

  it("프리셋 버튼은 영어에서만 숫자 앞을 띄운다", () => {
    const noop = () => {};
    const selector = createElement(ColumnPresetSelector, {
      columns: [], activePreset: 1, columnOrder: [], hiddenColumns: [], columnWidths: {}, isDirty: false, hasPreset: () => true, onApplyPreset: noop,
      onSaveActivePreset: () => true, onResetActivePreset: noop, onColumnOrderChange: noop, onHiddenColumnsChange: noop, onSetColumnWidth: noop,
    });
    const text = (isKorean: boolean) => render(selector, isKorean).replace(/<[^>]+>/g, "");
    expect(text(false)).toContain("Preset 1Preset 2");
    expect(text(true)).toContain("프리셋1프리셋2");
  });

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
