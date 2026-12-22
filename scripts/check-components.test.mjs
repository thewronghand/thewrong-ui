import { describe, expect, it } from "vitest";

import { compareSlots, findComponentProblems, flattenSlots } from "./check-components.mjs";

describe("컴포넌트 필수 사항", () => {
  it("모든 컴포넌트가 지킨다 (자세한 안내는 npm run check:components)", async () => {
    expect(await findComponentProblems()).toEqual([]);
  }, 60000);

  it("이름표의 이름, 속성 값, 상태가 하나라도 사라지거나 기록되지 않으면 알려 준다", () => {
    const button = { of: "button", values: { variant: ["primary", "danger"] }, states: ["pending"] };
    const recorded = flattenSlots({ button });
    expect(recorded).toEqual(["button", "button pending", "button variant:danger", "button variant:primary"]);
    expect(compareSlots(recorded, recorded)).toEqual([]);
    expect(compareSlots(recorded, flattenSlots({ button: { ...button, states: [] } }))).toEqual([
      expect.stringContaining('이름표 "button pending"가 사라졌습니다'),
    ]);
    expect(compareSlots(recorded, flattenSlots({ button, card: { of: "card" } }))).toEqual([
      expect.stringContaining('새 이름표 "card"가 기록되지 않았습니다'),
    ]);
  });
});
