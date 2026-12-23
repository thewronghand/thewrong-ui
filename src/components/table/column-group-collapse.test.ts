import { describe, expect, it } from "vitest";

import { applyColumnGroupCollapse, buildColumnSlots, flattenLeafColumns } from "./column-group-utils";
import type { TableColumn, TableColumnGroupMeta } from "./types";

const columns: TableColumn<unknown>[] = ["name", "jan", "feb", "mar", "note"].map((key) => ({ key, header: key }));
const visibleKeys = (group: Partial<TableColumnGroupMeta>, collapsed: string[]) => {
  const slots = buildColumnSlots(columns, [{ key: "sales", header: "Sales", columnKeys: ["jan", "feb", "mar"], ...group }]);
  const result = applyColumnGroupCollapse(slots, collapsed);
  return { keys: flattenLeafColumns(result).map((column) => column.key), collapse: result.find((slot) => slot.key === "sales")?.collapse };
};

describe("applyColumnGroupCollapse", () => {
  it("접힌 그룹은 첫 컬럼만 남긴다", () => {
    expect(visibleKeys({ collapsible: true }, ["sales"])).toEqual({
      keys: ["name", "jan", "note"],
      collapse: { collapsed: true, hiddenCount: 2 },
    });
  });

  it("펼친 그룹은 모두 보이고 접으면 숨을 수를 알린다", () => {
    expect(visibleKeys({ collapsible: true }, [])).toEqual({
      keys: ["name", "jan", "feb", "mar", "note"],
      collapse: { collapsed: false, hiddenCount: 2 },
    });
  });

  it("collapsible이 아니거나 컬럼이 하나면 접히지 않는다", () => {
    expect(visibleKeys({}, ["sales"])).toEqual({ keys: ["name", "jan", "feb", "mar", "note"], collapse: undefined });
    expect(visibleKeys({ collapsible: true, columnKeys: ["jan"] }, ["sales"]).collapse).toBeUndefined();
  });
});
