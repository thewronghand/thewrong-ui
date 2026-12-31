import { describe, expect, it } from "vitest";

import { areAllSelected, getSelectableValues, inOptionOrder, inPickedOrder, toggleAll, toggleValue } from "./multi-value";
import type { SelectOption } from "./types";

const options: SelectOption[] = [
  { value: "a", label: "A" },
  { value: 2, label: "B" },
  { value: "c", label: "C", disabled: true },
  { value: "d", label: "D" },
];

const arrange = inOptionOrder(options);

describe("MultiSelect의 값", () => {
  it("고른 차례가 아니라 옵션 차례로 돌려주고, 다시 누르면 뺀다", () => {
    expect(toggleValue(["d"], "2", arrange)).toEqual(["2", "d"]);
    expect(toggleValue(["2", "d"], "2", arrange)).toEqual(["d"]);
  });

  it("전체 선택은 비활성 옵션을 건너뛰고, 이미 고른 비활성 옵션은 그대로 둔다", () => {
    const selectable = getSelectableValues(options);
    expect(selectable).toEqual(["a", "2", "d"]);
    expect(toggleAll([], selectable, arrange)).toEqual(["a", "2", "d"]);
    expect(toggleAll(["c"], selectable, arrange)).toEqual(["a", "2", "c", "d"]);
    expect(toggleAll(["a", "2", "c", "d"], selectable, arrange)).toEqual(["c"]);
  });

  it("검색으로 좁힌 옵션만 고르고 빼며, 보이지 않는 옵션의 값은 남긴다", () => {
    expect(toggleAll(["d"], ["a"], arrange)).toEqual(["a", "d"]);
    expect(toggleAll(["a", "d"], ["a"], arrange)).toEqual(["d"]);
  });

  it("서버 검색이면 options에 없는 값을 지키고 고른 차례대로 둔다", () => {
    expect(toggleValue(["z", "d"], "a", inPickedOrder)).toEqual(["z", "d", "a"]);
    expect(toggleValue(["z", "d"], "d", inPickedOrder)).toEqual(["z"]);
    expect(toggleAll(["z", "a"], ["a", "2"], inPickedOrder)).toEqual(["z", "a", "2"]);
    expect(toggleAll(["z", "a", "2"], ["a", "2"], inPickedOrder)).toEqual(["z"]);
  });

  it("고를 수 있는 옵션이 없으면 모두 고른 것으로 보지 않는다", () => {
    expect(areAllSelected([], new Set())).toBe(false);
  });
});
