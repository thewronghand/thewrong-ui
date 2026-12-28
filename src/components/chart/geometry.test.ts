import { describe, expect, it } from "vitest";

import { dottedLinePath, dottedSlicePaths, slicePath, splitRuns, toSlices } from "./geometry";

it("빈 값에서 선을 끊는다", () => {
  expect(splitRuns([1, 2, null, 3, null, null, 4, 5])).toEqual([[1, 2], [3], [4, 5]]);
  expect(splitRuns([null, null])).toEqual([]);
});

/** 도트 그림의 path를 칸 목록으로 되돌린다. */
const cells = (path: string, dot: number) =>
  new Set([...path.matchAll(/M([\d.-]+) ([\d.-]+)h([\d.]+)v([\d.]+)/g)].flatMap(([, x, y, width, height]) =>
    Array.from({ length: Math.round(+width! / dot) }, (_, column) =>
      Array.from({ length: Math.round(+height! / dot) }, (_, row) => `${Math.round(+x! / dot) + column},${Math.round(+y! / dot) + row}`)).flat()));

describe("dottedLinePath", () => {
  it.each([
    ["완만한 선", [{ x: 0, y: 0 }, { x: 60, y: 9 }]],
    ["가파른 선", [{ x: 0, y: 90 }, { x: 12, y: 0 }, { x: 24, y: 60 }]],
    ["한 칸보다 촘촘한 점", [{ x: 0, y: 0 }, { x: 1, y: 30 }, { x: 2, y: 6 }, { x: 3, y: 45 }]],
  ])("%s이 끊기지 않는다", (_, points) => {
    const all = cells(dottedLinePath(points, 3, 3), 3);
    const [first] = all;
    const reached = new Set([first!]);
    const queue = [first!];
    while (queue.length > 0) {
      const [x, y] = queue.pop()!.split(",").map(Number) as [number, number];
      for (let dx = -1; dx <= 1; dx += 1) for (let dy = -1; dy <= 1; dy += 1) {
        const next = `${x + dx},${y + dy}`;
        if (!all.has(next) || reached.has(next)) continue;
        reached.add(next);
        queue.push(next);
      }
    }
    expect(reached.size).toBe(all.size);
  });
});

describe("원의 조각", () => {
  it("한 조각이 전부면 틈 없이 온전한 원을 그린다", () => {
    const [whole, nothing] = toSlices([5, 0]);
    expect(slicePath(whole!, 50, 0, 2).match(/A/g)).toHaveLength(2);
    expect(slicePath(whole!, 50, 30, 2).match(/A/g)).toHaveLength(4);
    expect(slicePath(nothing!, 50, 0, 2)).toBe("");
  });

  it("아주 작거나 아주 큰 조각에도 잘못된 숫자가 없고 원 밖으로 나가지 않는다", () => {
    for (const values of [[9999, 1], [1, 1], [1, 2, 3], [0.0001, 5, 0.0001]])
      for (const hole of [0, 30])
        for (const slice of toSlices(values)) {
          const path = slicePath(slice, 50, hole, 2);
          expect(path).not.toMatch(/NaN|Infinity/);
          for (const [, x, y] of path.matchAll(/(?:M|L|A[\d.]+ [\d.]+ 0 0 [01] )([\d.-]+) ([\d.-]+)/g)) expect(Math.hypot(+x! - 50, +y! - 50)).toBeLessThanOrEqual(50.02);
        }
  });

  it("도트로 찍은 조각은 서로 겹치지 않고 몫에 가까운 넓이를 갖는다", () => {
    const paths = dottedSlicePaths(toSlices([1, 1, 2]), 90, 0, 2).map((path) => cells(path, 2));
    const total = paths.reduce((sum, path) => sum + path.size, 0);
    expect(new Set(paths.flatMap((path) => [...path])).size).toBe(total);
    expect(paths[2]!.size / total).toBeCloseTo(0.5, 1);
    expect(paths[0]!.size / total).toBeCloseTo(0.25, 1);
  });
});
