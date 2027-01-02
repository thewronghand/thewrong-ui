import type { Side } from "@floating-ui/react";

/** 자리(px). 말풍선과 대상이 같은 좌표를 쓴다. */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** 강조 테두리가 대상 밖으로 나가는 거리. 테두리의 굵기까지다. */
export const RING_OUTSET = 6;
/** 꼬리의 길이. 밑변은 이 두 배다. */
export const ARROW_LENGTH = 8;
/** 대상과 상자 사이. 꼬리가 테두리에 닿지 않게 조금 더 띄운다. */
const GAP = RING_OUTSET + ARROW_LENGTH + 2;
/** 화면 끝과 상자 사이. */
const SCREEN_MARGIN = 8;
/** 큰 대상 안에 띄울 때 대상의 끝과 상자 사이. */
const INNER_MARGIN = 12;
/** 이보다 낮으면 글과 버튼이 함께 보이지 않는다. */
const LEAST_HEIGHT = 120;

export interface PlaceInput {
  /** 화면에서 보이는 전체 자리. */
  screen: Box;
  /** 대상의 보이는 부분. */
  target: Box;
  /** 줄이지 않은 상자의 크기. */
  size: { width: number; height: number };
  side: Side;
}

export interface Place {
  side: Side;
  x: number;
  y: number;
  /** 상자가 넘지 않을 높이. 글이 더 길면 안에서 스크롤한다. */
  maxHeight: number;
  /** 대상의 바깥에 있어 꼬리로 가리킬 수 있는지. 아니면 대상 안이나 위에 떠 있다. */
  isBeside: boolean;
}

const FALLBACKS: Record<Side, readonly Side[]> = {
  top: ["top", "bottom", "right", "left"],
  bottom: ["bottom", "top", "right", "left"],
  left: ["left", "right", "bottom", "top"],
  right: ["right", "left", "bottom", "top"],
};
const isVertical = (side: Side) => side === "top" || side === "bottom";
const widthOf = (box: Box) => box.right - box.left;
const heightOf = (box: Box) => box.bottom - box.top;
const inset = (box: Box, by: number): Box => ({ left: box.left + by, top: box.top + by, right: box.right - by, bottom: box.bottom - by });
/** 끝을 넘지 않게 한다. 다 들어가지 않으면 앞쪽을 맞춘다. */
export const clamp = (value: number, least: number, most: number) => Math.max(least, Math.min(value, most));

/** 대상의 옆마다 상자를 놓을 수 있는 길이. */
function getRooms(screen: Box, target: Box): Record<Side, number> {
  return {
    top: target.top - GAP - screen.top,
    bottom: screen.bottom - target.bottom - GAP,
    left: target.left - GAP - screen.left,
    right: screen.right - target.right - GAP,
  };
}

/** `side`의 옆에 대상의 가운데와 맞춰 놓고, 화면을 벗어나는 만큼 옆으로 민다. */
function putBeside({ target, size }: PlaceInput, screen: Box, side: Side, maxHeight: number): Place {
  const height = Math.min(size.height, maxHeight);
  const centered = {
    x: clamp((target.left + target.right - size.width) / 2, screen.left, screen.right - size.width),
    y: clamp((target.top + target.bottom - height) / 2, screen.top, screen.bottom - height),
  };
  const beside = {
    top: { x: centered.x, y: target.top - GAP - height },
    bottom: { x: centered.x, y: target.bottom + GAP },
    left: { x: target.left - GAP - size.width, y: centered.y },
    right: { x: target.right + GAP, y: centered.y },
  }[side];
  return { side, ...beside, maxHeight, isBeside: true };
}

/** `area` 안에서 고른 쪽의 끝에 놓는다. */
function putWithin(area: Box, { size }: PlaceInput, side: Side): Place {
  const height = Math.min(size.height, heightOf(area));
  const x = { left: area.left, right: area.right - size.width, top: (area.left + area.right - size.width) / 2, bottom: (area.left + area.right - size.width) / 2 }[side];
  const y = { top: area.top, bottom: area.bottom - height, left: (area.top + area.bottom - height) / 2, right: (area.top + area.bottom - height) / 2 }[side];
  return { side, x: clamp(x, area.left, area.right - size.width), y, maxHeight: heightOf(area), isBeside: false };
}

/**
 * 상자를 놓을 자리를 고른다.
 *
 * 1. 고른 쪽, 반대쪽, 옆쪽 가운데 다 들어가는 첫 쪽.
 * 2. 없으면 대상이 상자를 담을 만큼 클 때 대상의 안.
 * 3. 대상이 작으면 덮지 않도록 위아래 가운데 넓은 쪽에서 상자를 낮춘다.
 * 4. 낮출 자리도 없으면 화면을 벗어나지 않는 것을 지키고 대상 위에 겹친다.
 */
export function placeBubble(input: PlaceInput): Place {
  const { target, size, side } = input;
  const screen = inset(input.screen, SCREEN_MARGIN);
  const rooms = getRooms(screen, target);
  const fitting = FALLBACKS[side].find((item) => rooms[item] >= (isVertical(item) ? size.height : size.width));
  if (fitting) return putBeside(input, screen, fitting, isVertical(fitting) ? rooms[fitting] : heightOf(screen));

  const inner = inset(target, INNER_MARGIN);
  if (widthOf(inner) >= size.width && heightOf(inner) >= size.height) return putWithin(inner, input, side);

  const wider = rooms.top > rooms.bottom ? "top" : "bottom";
  if (rooms[wider] >= LEAST_HEIGHT) return putBeside(input, screen, wider, rooms[wider]);
  return putWithin(screen, input, wider);
}

/** 꼬리의 가운데가 상자의 변에서 놓일 자리. 모서리의 둥근 곳은 비운다. 대상을 가리킬 수 없으면 null이다. */
export function placeArrow({ side, x, y, isBeside }: Place, target: Box, size: { width: number; height: number }, radius: number): number | null {
  if (!isBeside) return null;
  const [start, length, near, far] = isVertical(side) ? [x, size.width, target.left, target.right] : [y, size.height, target.top, target.bottom];
  const margin = Math.min(radius + ARROW_LENGTH, length / 2);
  const center = clamp((near + far) / 2 - start, margin, length - margin);
  const isPointing = start + center >= near - RING_OUTSET && start + center <= far + RING_OUTSET;
  return isPointing ? center : null;
}
