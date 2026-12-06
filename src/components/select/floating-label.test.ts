import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MultiSelect } from "./MultiSelect";
import { Select } from "./Select";
import type { SelectLabelOption } from "./types";

const options = [{ value: "a", label: "항목" }];
const single = (
  labelOption: SelectLabelOption,
  extra: Record<string, unknown> = {},
) =>
  renderToStaticMarkup(
    createElement(Select, {
      variant: "box",
      options,
      value: "",
      onChange: () => {},
      label: "모델",
      labelOption,
      id: "t",
      ...extra,
    }),
  );

// 클래스 문자열 전체가 아니라 구조(래퍼 표식·라벨 for·순서)만 본다.
const WRAPPER = /<div class="[^"]*\bgroup\/select-floating\b[^"]*">/;
const order = (markup: string) => ({
  label: markup.indexOf("<label"),
  trigger: markup.indexOf('id="t"'),
});

describe("Select 플로팅 라벨 마크업", () => {
  it("floating은 트리거를 이름 있는 그룹 래퍼로 감싸고 라벨을 트리거 뒤에 for로 연결한다", () => {
    for (const searchable of [false, true]) {
      const markup = single("floating", { searchable });
      expect(markup).toMatch(WRAPPER);
      expect(markup).toMatch(/<label[^>]*for="t"[^>]*>모델<\/label>/);
      expect(markup.match(/<label/g)).toHaveLength(1);
      const { label, trigger } = order(markup);
      expect(trigger).toBeGreaterThan(-1);
      expect(label).toBeGreaterThan(trigger);
      // 이름 없는 group은 소비자 조상 .group에 반응하므로 쓰지 않는다.
      expect(markup).not.toMatch(/class="(?:[^"]*\s)?group(?:\s[^"]*)?"/);
      expect(markup).not.toMatch(/(?:^|[\s"])group-focus-within:/);
    }
  });

  it("sustain·appear는 기존처럼 래퍼 없이 라벨이 트리거 앞에 온다", () => {
    const sustain = single("sustain");
    expect(sustain).not.toMatch(WRAPPER);
    expect(sustain).toMatch(/<label[^>]*for="t"[^>]*>모델<\/label>/);
    const { label, trigger } = order(sustain);
    expect(label).toBeGreaterThan(-1);
    expect(label).toBeLessThan(trigger);
    expect(single("appear")).not.toContain("<label");
  });

  it("box 외 variant와 MultiSelect의 floating은 sustain으로 동작한다", () => {
    const line = single("floating", { variant: "line" });
    expect(line).not.toMatch(WRAPPER);
    const { label, trigger } = order(line);
    expect(label).toBeGreaterThan(-1);
    expect(label).toBeLessThan(trigger);
    const multi = renderToStaticMarkup(
      createElement(MultiSelect, {
        variant: "box",
        options,
        value: [],
        onChange: () => {},
        label: "다중",
        labelOption: "floating",
      }),
    );
    expect(multi).toContain(">다중</label>");
    expect(multi).not.toMatch(WRAPPER);
  });
});
