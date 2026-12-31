import { describe, expect, it } from "vitest";

import { applyColumnGroupCollapse, buildColumnSlots, dropMobileHidden, flattenLeafColumns } from "./column-group-utils";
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

describe("dropMobileHidden", () => {
  const drop = (hidden: string[], group: Partial<TableColumnGroupMeta> = {}) => {
    const slots = buildColumnSlots(
      columns.map((column) => ({ ...column, hideOnMobile: hidden.includes(column.key) })),
      [{ key: "sales", header: "Sales", columnKeys: ["jan", "feb"], ...group }],
    );
    return dropMobileHidden(slots).map((slot) => [slot.key, ...slot.leafColumns.map((column) => column.key)].join(":"));
  };

  it("그룹 안팎의 컬럼을 빼고, 모두 빠진 그룹은 제목도 뺀다", () => {
    expect(drop(["jan", "note"])).toEqual(["name:name", "sales:feb", "mar:mar"]);
    expect(drop(["jan", "feb"])).toEqual(["name:name", "mar:mar", "note:note"]);
  });

  it("그룹에 hideOnMobile을 주면 컬럼까지 뺀다", () => {
    expect(drop([], { hideOnMobile: true })).toEqual(["name:name", "mar:mar", "note:note"]);
  });
});
