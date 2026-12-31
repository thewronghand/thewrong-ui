import { describe, expect, it } from "vitest";

import { bandCells, cellAfterKey, pointCells } from "./cells";

describe.each([["막대", bandCells], ["선", pointCells]])("%s의 칸", (_, cellsOf) => {
  it.each([1, 2, 7])("칸이 %i개일 때 칸의 가운데를 짚으면 그 칸이다", (count) => {
    const cells = cellsOf(count);
    for (let index = 0; index < count; index++) expect(cells.nearest(cells.center(index))).toBe(index);
  });

  it("축 밖을 짚으면 끝 칸이다", () => {
    const cells = cellsOf(3);
    expect([cells.nearest(-0.5), cells.nearest(1.5)]).toEqual([0, 2]);
  });
});

describe("방향키로 옮길 칸", () => {
  it("짚은 칸이 없으면 앞으로는 처음, 뒤로는 끝에서 시작한다", () => {
    expect([cellAfterKey("ArrowRight", null, 4), cellAfterKey("ArrowLeft", null, 4)]).toEqual([0, 3]);
  });

  it("끝에서 멈추고, 옮기는 키가 아니면 null이다", () => {
    expect([cellAfterKey("ArrowDown", 3, 4), cellAfterKey("ArrowUp", 0, 4), cellAfterKey("a", 1, 4)]).toEqual([3, 0, null]);
  });
});
