/**
 * 축을 따라 늘어선 칸의 자리. 자리는 축의 처음을 0, 끝을 1로 센다.
 * 그리는 곳과 짚는 곳이 따로 셈하면 짚은 칸과 보이는 값이 어긋나므로, 두 셈을 한 묶음으로 만든다.
 */
export interface Cells {
  count: number;
  /** 칸 하나가 차지하는 폭. 선 차트의 칸은 점이라 0이다. */
  size: number;
  /** 칸의 가운데. */
  center: (index: number) => number;
  /** 그 자리에서 가장 가까운 칸. */
  nearest: (position: number) => number;
}

/** 막대의 칸. 축을 똑같이 나눈 폭을 하나씩 차지한다. */
export const bandCells = (count: number): Cells => ({
  count,
  size: 1 / count,
  center: (index) => (index + 0.5) / count,
  nearest: (position) => clamp(Math.floor(position * count), count),
});

/** 선의 칸. 첫 점과 마지막 점이 축의 양 끝에 놓이고, 하나뿐이면 가운데에 놓인다. */
export const pointCells = (count: number): Cells => ({
  count,
  size: 0,
  center: (index) => (count === 1 ? 0.5 : index / (count - 1)),
  nearest: (position) => clamp(Math.round(position * (count - 1)), count),
});

const clamp = (index: number, count: number) => Math.min(count - 1, Math.max(0, index));

const FORWARD = ["ArrowRight", "ArrowDown"];
const BACKWARD = ["ArrowLeft", "ArrowUp"];

/** 키를 눌러 갈 칸. 옮기는 키가 아니면 null이다. 짚은 칸이 없으면 방향에 따라 처음이나 끝에서 시작한다. */
export function cellAfterKey(key: string, index: number | null, count: number): number | null {
  if (FORWARD.includes(key)) return clamp(index === null ? 0 : index + 1, count);
  if (BACKWARD.includes(key)) return clamp(index === null ? count - 1 : index - 1, count);
  if (key === "Home") return clamp(0, count);
  if (key === "End") return clamp(count - 1, count);
  return null;
}
