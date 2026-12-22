const WARNING_FROM = 0.8;
const DANGER_FROM = 0.95;

/** 켜질 칸 수. 0이면 하나도 켜지지 않고 100이면 모두 켜진다. */
export function litSegments(value: number, segments: number): number {
  return Math.round((Math.min(100, Math.max(0, value)) / 100) * segments);
}

/** 켜진 칸의 색. 칸이 끝나는 자리로 정하므로 마지막 칸은 항상 위험색이다. */
export function segmentTone(index: number, segments: number): string {
  const end = (index + 1) / segments;
  if (end > DANGER_FROM) return "bg-error";
  if (end > WARNING_FROM) return "bg-warning";
  return "bg-success";
}
