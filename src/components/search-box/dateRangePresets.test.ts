import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { LocaleProvider, ko } from "@/components/locale-provider";

import { DEFAULT_DATE_RANGE_PRESETS } from "./dateRangePresets";
import { SearchBoxDateRange } from "./SearchBoxDateRange";
import type { DateRangePreset } from "./types";

const labels = (presets: DateRangePreset[], isKorean = false) => {
  const range = createElement(SearchBoxDateRange, { value: "", onChange: () => {}, presets, size: "small" });
  const html = renderToStaticMarkup(isKorean ? createElement(LocaleProvider, { messages: ko, children: range }) : range);
  return ["Yesterday", "Last month", "전일", "전월", "어제"].filter((label) => html.includes(label));
};

describe("기간 프리셋의 글", () => {
  it("기본 프리셋은 LocaleProvider의 언어를 따른다", () => {
    expect(labels(DEFAULT_DATE_RANGE_PRESETS)).toEqual(["Yesterday", "Last month"]);
    expect(labels(DEFAULT_DATE_RANGE_PRESETS, true)).toEqual(["전일", "전월"]);
  });

  it("앱이 적은 글은 언어와 상관없이 그대로 보인다", () => {
    expect(labels([{ ...DEFAULT_DATE_RANGE_PRESETS[0], label: "어제" }], true)).toEqual(["어제"]);
  });
});
