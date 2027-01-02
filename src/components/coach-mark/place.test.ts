import { expect, it } from "vitest";

import { placeArrow, placeBubble, type Box } from "./place";

const screen: Box = { left: 0, top: 0, right: 800, bottom: 600 };
const size = { width: 300, height: 150 };
const at = (left: number, top: number, width: number, height: number): Box => ({ left, top, right: left + width, bottom: top + height });

it("고른 쪽, 반대쪽, 옆쪽 순으로 들어가는 곳을 고른다", () => {
  expect(placeBubble({ screen, target: at(300, 200, 100, 40), size, side: "bottom" })).toMatchObject({ side: "bottom", x: 200, y: 256 });
  expect(placeBubble({ screen, target: at(300, 500, 100, 40), size, side: "bottom" })).toMatchObject({ side: "top", y: 334 });
  expect(placeBubble({ screen, target: at(20, 20, 100, 560), size, side: "bottom" })).toMatchObject({ side: "right", x: 136 });
  expect(placeBubble({ screen, target: at(0, 200, 800, 40), size, side: "left" })).toMatchObject({ side: "bottom" });
});

it("자리가 없을 때 큰 대상에서는 안에, 작은 대상에서는 상자를 낮춰 밖에 놓는다", () => {
  expect(placeBubble({ screen, target: at(10, 10, 780, 580), size, side: "bottom" })).toMatchObject({ isBeside: false, y: 428 });
  const tall = placeBubble({ screen, target: at(250, 250, 300, 40), size: { width: 300, height: 900 }, side: "bottom" });
  expect(tall).toMatchObject({ side: "bottom", isBeside: true, y: 306, maxHeight: 286 });
});

it("낮출 자리도 없으면 화면 안에 겹쳐 놓는다", () => {
  const place = placeBubble({ screen: { ...screen, right: 320, bottom: 220 }, target: at(10, 90, 300, 40), size, side: "top" });
  expect(place).toMatchObject({ isBeside: false, x: 10 });
  expect(place.y).toBeGreaterThanOrEqual(8);
  expect(place.y + 150).toBeLessThanOrEqual(212);
});

it("꼬리는 둥근 모서리를 피하고, 가리킬 수 없으면 그리지 않는다", () => {
  const place = { side: "bottom", x: 8, y: 100, maxHeight: 400, isBeside: true } as const;
  expect(placeArrow(place, at(100, 20, 40, 40), size, 20)).toBe(112);
  expect(placeArrow(place, at(8, 20, 32, 32), size, 20)).toBe(28);
  expect(placeArrow(place, at(0, 20, 8, 8), size, 20)).toBe(null);
  expect(placeArrow({ ...place, isBeside: false }, at(100, 20, 40, 40), size, 20)).toBe(null);
});
