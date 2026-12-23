import { describe, expect, it } from "vitest";
import {
  normalizeSliderValue,
  sliderMarks,
  sliderOffset,
  sliderPercent,
  sliderValueAt,
  snapSliderValue,
} from "./utils";

describe("Slider 범위 계산", () => {
  it("음수에서 양수까지의 범위를 시작점으로 채운다", () => {
    expect(sliderPercent(-30, -30, 6)).toBe(0);
    expect(sliderPercent(-12, -30, 6)).toBe(50);
    expect(sliderPercent(6, -30, 6)).toBe(100);
    expect(sliderPercent(100, -30, 6)).toBe(100);
    expect(sliderPercent(5, 5, 5)).toBe(0);
  });
  it("시작점 기준 step에 맞추고 소수 계산 오차를 제거한다", () => {
    expect(normalizeSliderValue(-29.24, -30, 6, 0.5)).toBe(-29);
    expect(normalizeSliderValue(-29.75, -30, 6, 0.5)).toBe(-29.5);
    expect(normalizeSliderValue(0.1 + 0.2, 0, 1, 0.1)).toBe(0.3);
    expect(normalizeSliderValue(0.15, 0, 1, 0.1)).toBe(0.2);
    expect(normalizeSliderValue(2, 0.1, 1, 0.3)).toBe(1);
    expect(normalizeSliderValue(-50, -30, 6, 0.5)).toBe(-30);
    expect(normalizeSliderValue(1, 0, 1, 0.3)).toBe(0.9);
    expect(normalizeSliderValue(1, 0, 1, 0.4)).toBe(0.8);
    expect(normalizeSliderValue(5, 0, 1, 0.4)).toBe(0.8);
  });
});

describe("Slider 좌표 계산", () => {
  it("thumb 중심은 양 끝에서 반지름만큼 안쪽에 있다", () => {
    expect(sliderOffset(-30, -30, 6, 116)).toBe(8);
    expect(sliderOffset(6, -30, 6, 116)).toBe(108);
    expect(sliderOffset(-12, -30, 6, 116)).toBe(58);
  });
  it("테마가 정한 thumb 폭을 따른다", () => {
    expect(sliderOffset(0, 0, 100, 48, 10)).toBe(5);
    expect(sliderOffset(100, 0, 100, 48, 10)).toBe(43);
    expect(sliderValueAt(24, 0, 100, 1, 48, 10)).toBe(50);
    expect(sliderValueAt(43, 0, 100, 1, 48, 10)).toBe(100);
  });
  it("좌표를 값으로 바꾸면 step에 맞고 범위를 벗어나지 않는다", () => {
    expect(sliderValueAt(58, -30, 6, 0.5, 116)).toBe(-12);
    expect(sliderValueAt(59, -30, 6, 0.5, 116)).toBe(-11.5);
    expect(sliderValueAt(0, -30, 6, 0.5, 116)).toBe(-30);
    expect(sliderValueAt(116, -30, 6, 0.5, 116)).toBe(6);
    expect(sliderValueAt(10, 0, 10, 1, 0)).toBe(10);
  });
});

describe("Slider 스냅 계산", () => {
  it("화면 거리 5px 안에서만 붙는다", () => {
    // 폭 116이면 이동 구간이 100px, 1px = 0.36
    expect(snapSliderValue(1.5, [0], -30, 6, 116)).toBe(0);
    expect(snapSliderValue(-1.5, [0], -30, 6, 116)).toBe(0);
    expect(snapSliderValue(2, [0], -30, 6, 116)).toBe(2);
    expect(snapSliderValue(1.5, [0], -30, 6, 376)).toBe(1.5);
  });
  it("여러 지점이면 가장 가까운 곳에 붙고 범위 밖 지점은 무시한다", () => {
    expect(snapSliderValue(52, [50, 53], 0, 100, 116)).toBe(53);
    expect(snapSliderValue(99, [102], 0, 100, 116)).toBe(99);
  });
  it("눈금은 thumb 중심과 같은 자리에 범위 안의 지점만 그린다", () => {
    expect(sliderMarks([0, 50, 100, 120], 0, 100)).toMatchObject({
      backgroundPosition: [
        "calc(0% + (var(--slider-thumb-width) - 2px) * 0.5) center",
        "calc(50% + (var(--slider-thumb-width) - 2px) * 0) center",
        "calc(100% + (var(--slider-thumb-width) - 2px) * -0.5) center",
      ].join(", "),
      backgroundSize: "2px var(--slider-mark-height)",
      backgroundRepeat: "no-repeat",
    });
    expect(sliderMarks([120], 0, 100)).toEqual({});
  });
});
