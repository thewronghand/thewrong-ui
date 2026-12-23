import { describe, expect, it } from "vitest";

import { computeRowSpans } from "./row-span-utils";

const spansOf = (keys: string[]) => computeRowSpans(keys, (key) => key);

describe("computeRowSpans", () => {
  it("행이 없으면 빈 배열이다", () => {
    expect(spansOf([])).toEqual([]);
  });

  it("이어진 같은 키를 첫 행에 합친다", () => {
    expect(spansOf(["a", "a", "b", "c", "c", "c"])).toEqual([
      { rowSpan: 2, groupStart: 0 },
      { rowSpan: 0, groupStart: 0 },
      { rowSpan: 1, groupStart: 2 },
      { rowSpan: 3, groupStart: 3 },
      { rowSpan: 0, groupStart: 3 },
      { rowSpan: 0, groupStart: 3 },
    ]);
  });

  it("떨어져 있는 같은 키는 합치지 않는다", () => {
    expect(spansOf(["a", "b", "a"]).map((span) => span.rowSpan)).toEqual([1, 1, 1]);
  });
});
