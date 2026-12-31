import { describe, expect, it } from "vitest";

import { placeLabel } from "./label-placement";

const floating = { variant: "box", label: "모델", labelMode: "floating", labelOption: "appear" } as const;
const plain = { variant: "box", label: "모델", labelOption: "appear" } as const;

describe("placeLabel", () => {
  it("라벨이 없으면 어떤 모드여도 자리가 없다", () => {
    expect(placeLabel({ ...floating, label: undefined, filled: true, isEngaged: true })).toBe("none");
    expect(placeLabel({ ...plain, label: "", labelOption: "sustain", filled: true, isEngaged: true })).toBe("none");
  });

  it("플로팅은 값이 있거나 쓰는 중이면 떠오르고, 아니면 쉰다", () => {
    expect(placeLabel({ ...floating, filled: false, isEngaged: false })).toBe("resting");
    expect(placeLabel({ ...floating, filled: true, isEngaged: false })).toBe("notch");
    expect(placeLabel({ ...floating, filled: false, isEngaged: true })).toBe("notch");
  });

  it("box가 아니면 플로팅을 무시하고 labelOption을 따른다", () => {
    expect(placeLabel({ ...floating, variant: "line", filled: false, isEngaged: true })).toBe("none");
    expect(placeLabel({ ...floating, variant: "line", filled: true, isEngaged: false })).toBe("above");
  });

  it("appear는 값이 있을 때만, sustain은 늘 필드 위에 보인다", () => {
    expect(placeLabel({ ...plain, filled: false, isEngaged: true })).toBe("none");
    expect(placeLabel({ ...plain, filled: true, isEngaged: false })).toBe("above");
    expect(placeLabel({ ...plain, labelOption: "sustain", filled: false, isEngaged: false })).toBe("above");
  });
});
