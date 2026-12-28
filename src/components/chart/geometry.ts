export interface Point {
  x: number;
  y: number;
}

/** 빈 값에서 끊은 선의 조각들. */
export function splitRuns<P>(points: readonly (P | null)[]): P[][] {
  const runs: P[][] = [];
  let run: P[] = [];
  for (const point of [...points, null]) {
    if (point) run.push(point);
    else if (run.length > 0) {
      runs.push(run);
      run = [];
    }
  }
  return runs;
}

const at = (value: number) => Number(value.toFixed(2));

export const linePath = (points: readonly Point[]) => points.map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${at(x)} ${at(y)}`).join("");

export const areaPath = (points: readonly Point[], baseline: number) =>
  points.length < 2 ? "" : `${linePath(points)}L${at(points[points.length - 1]!.x)} ${at(baseline)}L${at(points[0]!.x)} ${at(baseline)}Z`;

/** 선을 `dot` 크기의 네모로 찍는다. 도트로 그리는 테마에서 비스듬한 선이 매끈해지지 않게 한다. */
export function dottedLinePath(points: readonly Point[], dot: number, thickness: number): string {
  const cell = (value: number) => Math.round(value / dot);
  const thick = Math.max(1, cell(thickness));
  const columns = new Map<number, [top: number, bottom: number]>();
  const mark = (column: number, from: number, to: number) => {
    const [top, bottom] = columns.get(column) ?? [Infinity, -Infinity];
    columns.set(column, [Math.min(top, from, to), Math.max(bottom, from, to)]);
  };
  points.forEach((point, index) => {
    const next = points[index + 1];
    if (!next) return mark(cell(point.x), cell(point.y), cell(point.y));
    const [from, to] = [cell(point.x), cell(next.x)];
    const row = (column: number) => cell(point.y + ((next.y - point.y) * (column - from)) / Math.max(1, to - from));
    if (from === to) mark(from, cell(point.y), cell(next.y));
    // 한 열은 다음 열의 높이 바로 앞까지 채워야 가파른 곳에서도 이어진다.
    for (let column = from; column < to; column += 1) {
      const [here, there] = [row(column), row(column + 1)];
      mark(column, here, there === here ? here : there + Math.sign(here - there));
    }
  });
  const half = Math.floor(thick / 2);
  return [...columns].map(([column, [top, bottom]]) => rect(column - half, top - half, thick, bottom - top + thick, dot)).join("");
}

const rect = (x: number, y: number, width: number, height: number, dot: number) =>
  `M${at(x * dot)} ${at(y * dot)}h${at(width * dot)}v${at(height * dot)}h${at(-width * dot)}z`;

export interface Slice {
  /** 12시에서 시계 방향으로 잰 각도(라디안). */
  start: number;
  end: number;
}

const TURN = Math.PI * 2;

/** 음수와 빈 값은 0으로 본다. */
export function toSlices(values: readonly number[]): Slice[] {
  const total = values.reduce((sum, value) => sum + value, 0);
  let sum = 0;
  return values.map((value) => {
    const start = total === 0 ? 0 : (sum / total) * TURN;
    sum += value;
    return { start, end: total === 0 ? 0 : (sum / total) * TURN };
  });
}

/** 조각 하나의 윤곽선. 이웃과 `gap`만큼 나란히 벌어지고, 아주 작은 조각도 한 줄기는 남는다. */
export function slicePath({ start, end }: Slice, radius: number, innerRadius: number, gap: number): string {
  if (end <= start) return "";
  const point = (angle: number, distance: number) => `${at(radius + distance * Math.sin(angle))} ${at(radius - distance * Math.cos(angle))}`;
  // 호의 시작과 끝이 같으면 그려지지 않고 반 바퀴를 넘으면 짧은 쪽으로 그려지므로 늘 반으로 나눈다.
  const arc = (from: number, to: number, distance: number, sweep: 0 | 1) => {
    const middle = (from + to) / 2;
    return `A${at(distance)} ${at(distance)} 0 0 ${sweep} ${point(middle, distance)}A${at(distance)} ${at(distance)} 0 0 ${sweep} ${point(to, distance)}`;
  };
  const angle = end - start;
  if (angle > TURN - 1e-6) {
    const hole = innerRadius > 0 ? `M${point(end, innerRadius)}${arc(end, start, innerRadius, 0)}Z` : "";
    return `M${point(start, radius)}${arc(start, end, radius, 1)}Z${hole}`;
  }
  const inset = (distance: number) => Math.min(Math.asin(Math.min(1, gap / 2 / distance)), angle * 0.35);
  const outer = inset(radius);
  const edge = `M${point(start + outer, radius)}${arc(start + outer, end - outer, radius, 1)}`;
  if (innerRadius > 0) {
    const inner = inset(innerRadius);
    return `${edge}L${point(end - inner, innerRadius)}${arc(end - inner, start + inner, innerRadius, 0)}Z`;
  }
  // 두 변을 안쪽으로 민 만큼 꼭짓점도 가운데에서 물러난다. 아주 좁거나 넓은 조각은 끝없이 멀어지므로 막는다.
  const apex = Math.min(gap / 2 / Math.sin(angle / 2), gap * 2);
  return `${edge}L${point((start + end) / 2, apex)}Z`;
}

/** 조각을 `dot` 크기의 네모로 찍는다. 조각 사이는 한 칸 비운다. */
export function dottedSlicePaths(slices: readonly Slice[], radius: number, innerRadius: number, dot: number): string[] {
  const paths = slices.map(() => "");
  const visible = slices.filter(({ start, end }) => end > start);
  const boundaries = visible.length > 1 ? visible.map(({ start }) => start) : [];
  const cells = Math.floor((radius * 2) / dot);
  const offset = (radius * 2 - cells * dot) / 2;

  const sliceAt = (column: number, row: number): number => {
    const x = offset + (column + 0.5) * dot - radius;
    const y = offset + (row + 0.5) * dot - radius;
    const distance = Math.hypot(x, y);
    if (distance > radius || distance < innerRadius) return -1;
    const isGap = boundaries.some((angle) => {
      const along = x * Math.sin(angle) - y * Math.cos(angle);
      const across = x * Math.cos(angle) + y * Math.sin(angle);
      return along > -dot / 2 && across >= -dot / 2 && across < dot / 2;
    });
    if (isGap) return -1;
    const angle = (Math.atan2(x, -y) + TURN) % TURN;
    return slices.findIndex(({ start, end }) => angle >= start && angle < end);
  };

  for (let row = 0; row < cells; row += 1) {
    let from = 0;
    let current = -1;
    for (let column = 0; column <= cells; column += 1) {
      const index = column === cells ? -1 : sliceAt(column, row);
      if (index === current) continue;
      if (current >= 0) paths[current] += `M${at(offset + from * dot)} ${at(offset + row * dot)}h${at((column - from) * dot)}v${dot}h${at(-(column - from) * dot)}z`;
      [from, current] = [column, index];
    }
  }
  return paths;
}
