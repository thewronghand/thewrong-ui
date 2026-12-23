/**
 * 도트 그림을 테마의 `icons`나 `appIcons`에 넣을 SVG로 바꾼다. `#`은 칠하는 칸, `.`은 빈칸이다.
 * `terminal`의 아이콘과 한 벌로 보이려면 가로세로 12칸으로 그린다.
 *
 * @example
 * ```ts
 * pixelIcon(`
 * ............
 * .##.......#.
 * .##.....###.
 * .##...#####.
 * .##.#######.
 * .##.#######.
 * .##.#######.
 * .##.#######.
 * .##...#####.
 * .##.....###.
 * .##.......#.
 * ............
 * `);
 * ```
 */
export function pixelIcon(drawing: string): string {
  const rows = drawing.trim().split(/\s*\n\s*/);
  const width = rows[0]!.length;
  if (rows.some((row) => row.length !== width || /[^#.]/.test(row))) throw new Error("도트 그림: 모든 줄을 같은 길이로 맞추고 #과 .만 씁니다.");
  // 이어진 칸을 묶어 path 하나로 만든다. 나눠 그리면 칸 사이에 실금이 보인다.
  const path = rows.flatMap((row, y) => [...row.matchAll(/#+/g)].map(({ 0: run, index }) => `M${index} ${y}h${run.length}v1h-${run.length}z`)).join("");
  return `<svg viewBox="0 0 ${width} ${rows.length}"><path d="${path}"/></svg>`;
}
