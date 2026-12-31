import { describe, expect, it } from "vitest";

import { areAllSelected, getSelectableValues, toggleAll, toggleValue } from "./multi-value";
import type { SelectOption } from "./types";

const options: SelectOption[] = [
  { value: "a", label: "A" },
  { value: 2, label: "B" },
  { value: "c", label: "C", disabled: true },
  { value: "d", label: "D" },
];

describe("MultiSelect의 값", () => {
  it("고른 차례가 아니라 옵션 차례로 돌려주고, 다시 누르면 뺀다", () => {
    expect(toggleValue(options, new Set(["d"]), "2")).toEqual(["2", "d"]);
    expect(toggleValue(options, new Set(["2", "d"]), "2")).toEqual(["d"]);
  });

  it("전체 선택은 비활성 옵션을 건너뛰고, 이미 고른 비활성 옵션은 그대로 둔다", () => {
    const selectable = getSelectableValues(options);
    expect(selectable).toEqual(["a", "2", "d"]);
    expect(toggleAll(options, [], selectable)).toEqual(["a", "2", "d"]);
    expect(toggleAll(options, ["c"], selectable)).toEqual(["a", "2", "c", "d"]);
    expect(toggleAll(options, ["a", "2", "c", "d"], selectable)).toEqual(["c"]);
  });

  it("검색으로 좁힌 옵션만 고르고 빼며, 보이지 않는 옵션의 값은 남긴다", () => {
    expect(toggleAll(options, ["d"], ["a"])).toEqual(["a", "d"]);
    expect(toggleAll(options, ["a", "d"], ["a"])).toEqual(["d"]);
  });

  it("고를 수 있는 옵션이 없으면 모두 고른 것으로 보지 않는다", () => {
    expect(areAllSelected([], new Set())).toBe(false);
  });
});
