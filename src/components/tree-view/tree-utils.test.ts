import { describe, expect, it } from "vitest";
import { getTreeAction, getVisibleNodes } from "./tree-utils";

const ITEMS = [{ value: "a", label: "a", children: [{ value: "a1", label: "a1" }] }, { value: "b", label: "b" }];

describe("TreeView 키보드", () => {
  it("펼친 항목의 자식만 보인다", () => {
    expect(getVisibleNodes(ITEMS, []).map((node) => node.item.value)).toEqual(["a", "b"]);
    expect(getVisibleNodes(ITEMS, ["a"]).map((node) => [node.item.value, node.level, node.parent])).toEqual([["a", 1, undefined], ["a1", 2, "a"], ["b", 1, undefined]]);
  });
  it("→는 펼친 뒤 들어가고 ←는 부모로 나온 뒤 접는다", () => {
    const closed = getVisibleNodes(ITEMS, []);
    const opened = getVisibleNodes(ITEMS, ["a"]);
    expect(getTreeAction("ArrowRight", closed, "a", [])).toEqual({ type: "expand", value: "a" });
    expect(getTreeAction("ArrowRight", opened, "a", ["a"])).toEqual({ type: "focus", value: "a1" });
    expect(getTreeAction("ArrowLeft", opened, "a1", ["a"])).toEqual({ type: "focus", value: "a" });
    expect(getTreeAction("ArrowLeft", opened, "a", ["a"])).toEqual({ type: "collapse", value: "a" });
    expect(getTreeAction("ArrowDown", opened, "b", ["a"])).toBeUndefined();
  });
});
