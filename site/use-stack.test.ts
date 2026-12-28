import { describe, expect, it } from "vitest";

import { splitIntoColumns } from "./use-stack";

describe("splitIntoColumns", () => {
  it("순서를 지키면서 가장 긴 단이 짧아지게 나눈다", () => {
    expect(splitIntoColumns([100, 100, 100, 100], 2)).toEqual([0, 0, 1, 1]);
    expect(splitIntoColumns([300, 100, 100, 100], 2)).toEqual([0, 1, 1, 1]);
    expect(splitIntoColumns([100, 100, 300], 2)).toEqual([0, 0, 1]);
  });

  it("단의 수를 넘지 않는다", () => {
    const heights = Array.from({ length: 33 }, (_, index) => 80 + ((index * 137) % 300));
    for (const count of [1, 2, 3, 4, 5]) expect(new Set(splitIntoColumns(heights, count)).size).toBe(count);
  });

  it("카드가 없으면 빈 배열이다", () => expect(splitIntoColumns([], 3)).toEqual([]));
});
