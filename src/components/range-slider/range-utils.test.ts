import { describe, expect, it } from "vitest";
import { moveThumb, nearestThumb, normalizeRange } from "./range-utils";

const LIMITS = { min: 0, max: 100, step: 5, minGap: 10 };

describe("RangeSlider 값", () => {
  it("범위와 step에 맞추고 작은 쪽을 앞에 둔다", () => {
    expect(normalizeRange([83, -20], LIMITS)).toEqual([0, 85]);
  });
  it("다른 손잡이를 넘지 않고 최소 간격에서 멈춘다", () => {
    expect(moveThumb([20, 60], 0, 90, LIMITS)).toEqual([50, 60]);
    expect(moveThumb([20, 60], 1, 0, LIMITS)).toEqual([20, 30]);
  });
  it("겹친 손잡이는 누른 쪽으로 움직일 수 있는 것을 고른다", () => {
    expect(nearestThumb([50, 50], 70)).toBe(1);
    expect(nearestThumb([50, 50], 30)).toBe(0);
    expect(nearestThumb([20, 80], 30)).toBe(0);
  });
});
