import { describe, expect, it } from "vitest";

import { formatPercent, niceScale, pickLabels, sum, toNumber } from "./scale";

describe("niceScale", () => {
  it.each([
    [[0, 96], 4, [0, 25, 50, 75, 100]],
    [[0, 1720], 4, [0, 500, 1000, 1500, 2000]],
    [[-90, 590], 4, [-200, 0, 200, 400, 600]],
    [[36.5, 38.2], 4, [36.5, 37, 37.5, 38, 38.5]],
    [[0.1, 0.3], 2, [0.1, 0.2, 0.3]],
  ])("%j를 %i칸쯤으로 나눈다", (values, count, ticks) => {
    expect(niceScale(values, count).ticks).toEqual(ticks);
  });

  it("정수만 있으면 1보다 잘게 나누지 않는다", () => {
    expect(niceScale([0, 2], 5).ticks).toEqual([0, 1, 2]);
    expect(niceScale([0, 10, 7], 4).ticks).toEqual([0, 5, 10]);
  });

  it("값이 모두 같아도 축이 생긴다", () => {
    expect(niceScale([0], 4)).toMatchObject({ min: 0, max: 1 });
    expect(niceScale([80, 80], 4).min).toBe(0);
    expect(niceScale([-80], 4).max).toBe(0);
  });

  it.each([[[0.1 + 0.2, 0.3]], [[33.3 * 3, 99.9]], [[-0.3, -0.1 - 0.2]]])("계산 오차만큼만 다른 %j는 같은 값으로 본다", (values) => {
    expect(niceScale(values, 4)).toEqual(niceScale(values.slice(1), 4));
  });

  it("아주 작거나 큰 값, 아주 많은 값도 모두 축 안에 둔다", () => {
    for (const values of [[1e-9, 3e-9], [2e15, 9e15], [1, 1.0000001], [1234567890123, 1234567890129], Array.from({ length: 200_000 }, (_, index) => index)]) {
      const { min, max, ticks } = niceScale(values, 5);
      expect(min).toBeLessThanOrEqual(values[0]!);
      expect(max).toBeGreaterThanOrEqual(values[values.length - 1]!);
      expect(new Set(ticks).size).toBe(ticks.length);
      expect(ticks.length).toBeLessThanOrEqual(8);
    }
  });
});

it.each([
  [[0.1, 0.2], 0.3],
  [[1.1, 2.2, 0.05], 3.35],
  [[1234567890123], 1234567890123],
  [[1234567890123, 0.5], 1234567890123.5],
  [[9007199254740990, 1], 9007199254740991],
  [[1e-9, 2e-9], 3e-9],
  [[-0.1, -0.2], -0.3],
  [[1e21, 1e21], 2e21],
])("%j의 합은 %d이다", (values, total) => {
  expect(sum(values)).toBe(total);
});

it("숫자가 아니면 빈 값으로 본다", () => {
  expect([1, 0, null, undefined, "3", NaN, Infinity].map(toNumber)).toEqual([1, 0, null, null, null, null, null]);
});

it("0이나 전부가 아닌 비율을 0%나 100%로 적지 않는다", () => {
  expect([0, 0.001, 0.44, 0.999, 1].map(formatPercent)).toEqual(["0%", "<1%", "44%", ">99%", "100%"]);
});

describe("pickLabels", () => {
  const line = (count: number, size: number) => (index: number) => (index / (count - 1)) * size;

  it("자리가 넉넉하면 모두 보이고 양 끝을 안쪽으로 맞춘다", () => {
    const labels = pickLabels(4, line(4, 300), { size: 300, labelSize: 40 });
    expect(labels.map(({ align }) => align)).toEqual(["start", "center", "center", "end"]);
  });

  it.each([[7, 408, 41], [120, 408, 47], [120, 230, 47], [30, 300, 128], [2, 60, 50]])("%i개를 %ipx에 놓아도 겹치거나 넘치지 않는다", (count, size, labelSize) => {
    const center = line(count, size);
    const boxes = pickLabels(count, center, { size, labelSize }).map(({ index, align }) => {
      const left = align === "start" ? 0 : align === "end" ? size - labelSize : center(index) - labelSize / 2;
      return [left, left + labelSize] as const;
    });
    expect(boxes.length).toBeGreaterThan(0);
    boxes.forEach(([left, right], index) => {
      expect(left).toBeGreaterThanOrEqual(0);
      expect(right).toBeLessThanOrEqual(size + 0.5);
      if (index > 0) expect(left).toBeGreaterThan(boxes[index - 1]![1]);
    });
  });
});
