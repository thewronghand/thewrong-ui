import { describe, expect, it } from "vitest";
import { filterCommandGroups, getNextEnabledIndex } from "./CommandPalette";

const onSelect = () => {};

describe("CommandPalette", () => {
  it("숨은 검색어로도 찾고 빈 묶음은 뺀다", () => {
    const groups = [
      { label: "이동", items: [{ value: "s", label: "설정", keywords: ["preferences"], onSelect }] },
      { label: "동작", items: [{ value: "n", label: "새 문서", onSelect }] },
    ];
    expect(filterCommandGroups(groups, "pref").map((group) => group.label)).toEqual(["이동"]);
  });
  it("비활성 항목을 건너뛰고 끝에서 처음으로 돈다", () => {
    const items = [{}, { disabled: true }, {}];
    expect(getNextEnabledIndex(items, 0, 1)).toBe(2);
    expect(getNextEnabledIndex(items, 2, 1)).toBe(0);
    expect(getNextEnabledIndex(items, 0, -1)).toBe(2);
    expect(getNextEnabledIndex([{ disabled: true }], -1, 1)).toBe(-1);
  });
});
