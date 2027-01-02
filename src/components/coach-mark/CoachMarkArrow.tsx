import type { Side } from "@floating-ui/react";
import type { CSSProperties } from "react";

import { slot } from "@/components/_shared/slot";

import { ARROW_LENGTH } from "./place";
import type { Edge } from "./read-edge";

/** 아래를 가리키게 그린 꼬리를 상자의 어느 변에 어떻게 돌려 붙이는지. */
const TURNS: Record<Side, { edge: "left" | "top"; anchor: "left" | "right" | "top" | "bottom"; rotate: string }> = {
  top: { edge: "left", anchor: "top", rotate: "0deg" },
  bottom: { edge: "left", anchor: "bottom", rotate: "180deg" },
  left: { edge: "top", anchor: "left", rotate: "-90deg" },
  right: { edge: "top", anchor: "right", rotate: "90deg" },
};

interface CoachMarkArrowProps {
  side: Side;
  /** 상자의 변에서 꼬리의 가운데까지. */
  center: number;
  edge: Edge;
  className: string;
  style?: CSSProperties;
  isLeaving: boolean;
}

/** 상자의 테두리를 이어 그린 꼬리. 밑변은 상자의 테두리를 덮고, 두 빗변이 그 테두리와 만난다. */
export function CoachMarkArrow({ side, center, edge, className, style, isLeaving, ...placing }: CoachMarkArrowProps & { "data-placing"?: string }) {
  const box = ARROW_LENGTH * 2;
  const { width: line, cover } = edge;
  const base = cover + line;
  const tip = base + ARROW_LENGTH;
  // 빗변은 45도라 선의 굵기만큼 안으로 들이려면 가로로 √2배를 옮긴다.
  const slant = line * Math.SQRT2;
  const turn = TURNS[side];
  return (
    <svg
      {...slot("coach-mark-arrow")}
      {...placing}
      data-closing={isLeaving ? "" : undefined}
      aria-hidden="true"
      width={box}
      height={box}
      viewBox={`0 0 ${box} ${box}`}
      className={className}
      style={{ color: edge.color, fill: edge.face, ...style, [turn.edge]: center - ARROW_LENGTH, [turn.anchor]: `calc(100% - ${base}px)`, rotate: turn.rotate }}
    >
      <path d={`M0 ${base}L${ARROW_LENGTH} ${tip}L${box} ${base}Z`} fill="currentColor" />
      <path d={`M${slant - line} 0H${box - slant + line}V${cover}L${ARROW_LENGTH} ${tip - slant}L${slant - line} ${cover}Z`} />
    </svg>
  );
}
