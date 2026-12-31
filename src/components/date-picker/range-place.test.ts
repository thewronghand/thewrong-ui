import { describe, expect, it } from "vitest";

import { placeInRange, type RangePlace, type ShownCells } from "./range-place";

const ALL: ShownCells = [-7, 60];
/** 시작이 0, 끝이 last인 기간에서 index번째 칸. */
const at = (index: number, last: number, shown = ALL) => placeInRange(index, index - last, shown);
const bandOf = ({ band }: RangePlace) => band && Object.values(band);

describe("placeInRange", () => {
  it("하나만 고르면 그 칸만 고른 칸이고, 기간의 끝도 띠도 없다", () => {
    expect(placeInRange(0, null, ALL)).toEqual({ isEdge: true, isBetween: false, ends: { start: false, end: false } });
    expect(placeInRange(3, null, ALL).isEdge).toBe(false);
    expect(placeInRange(null, null, ALL).isEdge).toBe(false);
  });

  it("기간의 시작부터 끝까지 순서와 길이를 알린다", () => {
    expect([0, 1, 2].map((index) => bandOf(at(index, 2)))).toEqual([[0, 3], [1, 3], [2, 3]]);
    expect([0, 1, 2].map((index) => at(index, 2).ends)).toEqual([{ start: true, end: false }, { start: false, end: false }, { start: false, end: true }]);
    expect([-1, 0, 1, 2, 3].map((index) => at(index, 2).isBetween)).toEqual([false, false, true, false, false]);
  });

  it("기간 밖과 하루짜리 기간에는 띠가 없다", () => {
    expect([at(-1, 2), at(3, 2), at(0, 0)].map(bandOf)).toEqual([undefined, undefined, undefined]);
    expect(at(0, 0).ends).toEqual({ start: true, end: true });
  });

  it("화면에 보이는 칸만 센다", () => {
    expect(bandOf(at(30, 90, [28, 62]))).toEqual([2, 35]);
  });
});
