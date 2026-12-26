import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Select } from "./Select";
import { MultiSelect } from "./MultiSelect";

const options = [{ value: "a", label: "항목" }];

describe("Select 트리거 이름", () => {
  it("검색형 선택의 래퍼는 표현용이며 combobox는 입력 하나뿐이다", () => {
    const markup = renderToStaticMarkup(createElement(Select, {
      variant: "box", options, value: "", onValueChange: () => {}, searchable: true,
      "aria-label": "검색",
    }));
    expect(markup.match(/role="combobox"/g)).toHaveLength(1);
    expect(markup).toMatch(/role="presentation"[^>]*>[\s\S]*<input[^>]*role="combobox"/);
  });
  it("단일 선택의 버튼과 검색 입력에 aria-label을 전달한다", () => {
    for (const searchable of [false, true] as const) {
      const markup = renderToStaticMarkup(createElement(Select, {
        variant: "box", options, value: "", onValueChange: () => {}, searchable,
        label: "시각 라벨", labelOption: "sustain", "aria-label": "시각 라벨 명시 이름",
      }));
      expect(markup).toMatch(/role="combobox"[^>]*aria-label="시각 라벨 명시 이름"|aria-label="시각 라벨 명시 이름"[^>]*role="combobox"/);
      expect(markup).toContain("시각 라벨");
    }
  });
  it("다중 선택 트리거에 aria-labelledby를 전달한다", () => {
    const markup = renderToStaticMarkup(createElement(MultiSelect, {
      variant: "box", options, value: [], onValueChange: () => {}, "aria-labelledby": "external-label",
    }));
    expect(markup).toMatch(/role="combobox"[^>]*aria-labelledby="external-label"|aria-labelledby="external-label"[^>]*role="combobox"/);
  });
  it("다중 선택 트리거에 aria-label을 전달한다", () => {
    const markup = renderToStaticMarkup(createElement(MultiSelect, {
      variant: "box", options, value: [], onValueChange: () => {}, "aria-label": "국가 선택",
    }));
    expect(markup).toMatch(/role="combobox"[^>]*aria-label="국가 선택"|aria-label="국가 선택"[^>]*role="combobox"/);
  });
  it("컨테이너 클래스와 나머지 props를 병합하고 트리거는 전체 폭을 쓴다", () => {
    const containerProps = { className: "w-40", title: "컨테이너" };
    const single = renderToStaticMarkup(createElement(Select, {
      variant: "box", options, value: "", onValueChange: () => {}, containerProps,
    }));
    const multi = renderToStaticMarkup(createElement(MultiSelect, {
      variant: "box", options, value: [], onValueChange: () => {}, containerProps,
    }));
    for (const markup of [single, multi]) {
      expect(markup).toMatch(/^<div[^>]*title="컨테이너"/);
      expect(markup.match(/^<div[^>]*class="([^"]*)"/)?.[1]).toContain("min-w-0 w-40");
      expect(markup).toMatch(/<button[^>]*class="[^"]*w-full/);
      expect(markup.match(/^<div[^>]*class="([^"]*)"/)?.[1]).not.toContain("w-full");
    }
  });
});
