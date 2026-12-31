import type { CSSProperties } from "react";

/** 화면에 보이는 첫 칸과 마지막 칸. 기간의 첫 칸을 0으로 센다. */
export type ShownCells = [first: number, last: number];

/** 칸 하나가 고른 값이나 기간의 어디에 놓이는지. 날짜와 월 칸이 함께 쓴다. */
export interface RangePlace {
  /** 고른 칸. 기간이면 양 끝. */
  isEdge: boolean;
  /** 양 끝을 뺀 가운데. */
  isBetween: boolean;
  /** 기간의 시작과 끝. 하나만 골랐으면 둘 다 false다. */
  ends: { start: boolean; end: boolean };
  /** 띠를 그릴 칸에만 있다. */
  band?: CSSProperties;
}

/**
 * 시작과 끝에서 떨어진 칸 수로 자리를 정한다. 뒤에 있으면 양수, 고르지 않은 쪽은 null.
 *
 * 띠에는 화면에 보이는 칸만 세어 테마에 알린다. 기간 전체로 세면, 긴 기간의 뒤쪽만 보일 때 안 보이는 앞쪽을 기다리느라 늦게 찬다.
 */
export function placeInRange(fromStart: number | null, fromEnd: number | null, [firstShown, lastShown]: ShownCells): RangePlace {
  const isStart = fromStart === 0;
  const isEnd = fromEnd === 0;
  const isEdge = isStart || isEnd;
  if (fromStart === null || fromEnd === null) return { isEdge, isBetween: false, ends: { start: false, end: false } };

  const isBetween = fromStart > 0 && fromEnd < 0;
  const ends = { start: isStart, end: isEnd };
  // 하루짜리 기간은 양 끝이 한 칸이라 이을 띠가 없다.
  if (!isBetween && isStart === isEnd) return { isEdge, isBetween, ends };

  const start = Math.max(0, firstShown);
  const band = { "--band-index": fromStart - start, "--band-count": Math.min(fromStart - fromEnd, lastShown) - start + 1 } as CSSProperties;
  return { isEdge, isBetween, ends, band };
}
