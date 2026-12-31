import { describe, expect, it } from "vitest";

import { buildColumnSlots } from "./column-group-utils";
import { buildLanes, sumWidths } from "./table-lanes";
import type { TableColumn } from "./types";

const columns: TableColumn<unknown>[] = [
  { key: "selection", header: "앱이 정한 키" },
  { key: "name", header: "이름", sticky: true },
  { key: "price", header: "가격" },
  { key: "stock", header: "재고", hideOnMobile: true },
];
const slots = buildColumnSlots(columns, [{ key: "g", header: "묶음", columnKeys: ["price", "stock"] }]);
const build = (hasSelection: boolean) =>
  buildLanes({
    slots,
    hasSelection,
    getWidth: () => "100px",
    getSticky: (key) => (key === "name" ? { left: 0 } : undefined),
  });

describe("buildLanes", () => {
  it("헤더 첫 행이 차지하는 칸 수가 본문의 칸 수와 같다", () => {
    for (const hasSelection of [false, true]) {
      const { lanes, headerCells, groupedLanes } = build(hasSelection);
      const span = headerCells.reduce((sum, cell) => sum + (cell.kind === "group" ? cell.slot.leafColumns.length : 1), 0);
      expect(span).toBe(lanes.length);
      expect(groupedLanes.map((lane) => lane.column.key)).toEqual(["price", "stock"]);
    }
  });

  it("앱의 컬럼 키가 selection이어도 선택 자리와 키가 겹치지 않는다", () => {
    const keys = build(true).lanes.map((lane) => lane.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

it("sumWidths는 읽을 수 없는 폭을 0으로 센다", () => {
  expect(sumWidths(["48px", "100.5px", "auto"])).toBe(148.5);
});
