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

describe("Select 플로팅 라벨 마크업", () => {
  it("floating은 트리거를 group 래퍼로 감싸고 라벨을 트리거 뒤에 for로 연결한다", () => {
    for (const searchable of [false, true]) {
      const markup = single("floating", { searchable });
      expect(markup).toMatch(
        /<div class="group relative">[\s\S]*id="t"[\s\S]*<label for="t"[^>]*>모델<\/label><\/div>/,
      );
      expect(markup.match(/<label/g)).toHaveLength(1);
    }
  });

  it("sustain·appear는 기존처럼 래퍼 없이 라벨이 트리거 앞에 온다", () => {
    const sustain = single("sustain");
    expect(sustain).not.toContain("group relative");
    expect(sustain).toMatch(
      /<label class="block text-xs font-medium mb-2[^"]*" for="t">모델<\/label><button/,
    );
    expect(single("appear")).not.toContain("<label");
  });

  it("box 외 variant와 MultiSelect의 floating은 sustain으로 동작한다", () => {
    const line = single("floating", { variant: "line" });
    expect(line).not.toContain("group relative");
    expect(line).toMatch(/<label class="block[^"]*" for="t">모델<\/label>/);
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
    expect(multi).not.toContain("group relative");
  });
});
