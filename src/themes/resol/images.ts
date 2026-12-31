import { svgUrl } from "@/themes/svg-url";

/** 점으로 그린 그림. 색은 칸마다 셋이 차례로 돌아간다. */

const INKS = 3;
type Inks = readonly [string, string, string];
const pickInk = ([first, second, third]: Inks, index: number) => ({ 0: first, 1: second })[index % INKS] ?? third;
const inkAt = (inks: Inks, x: number, y: number) => pickInk(inks, x + y * 2);
const CELLS = [0, 1, 2].flatMap((y) => [0, 1, 2].map((x) => [x, y] as const));

/** 같은 색의 점을 한 선으로 묶는다. 길이가 0인 선의 둥근 끝이 점이 된다. */
const stroke = (color: string, width: number, points: string[]) => `<path stroke="${color}" stroke-width="${width.toFixed(2)}" d="${points.join("")}"/>`;
const round = (value: number) => Number(value.toFixed(2));
const draw = (width: number, height: number, content: string, more = "") => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" ${more}><g fill="none" stroke-linecap="round">${content}</g></svg>`);

const channel = (color: string, at: number) => Number.parseInt(color.slice(at, at + 2), 16);
const mix = (from: string, to: string, share: number) => `#${[1, 3, 5].map((at) => Math.round(channel(from, at) + (channel(to, at) - channel(from, at)) * share).toString(16).padStart(2, "0")).join("")}`;

/** 점 무늬 3×3칸. */
export const spots = (inks: Inks) => draw(3, 3, inks.map((ink, index) => stroke(ink, 0.88, CELLS.filter(([x, y]) => (x + y * 2) % INKS === index).map(([x, y]) => `M${x + 0.5} ${y + 0.5}h0`))).join(""), 'width="48" height="48"');
/** 네모로 꽉 채운 무늬. 마스크로 점을 뚫는 면에 입힌다. */
export const hues = (inks: Inks) => svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="3" height="3" shape-rendering="crispEdges">${CELLS.map(([x, y]) => `<path fill="${inkAt(inks, x, y)}" d="M${x} ${y}h1v1h-1z"/>`).join("")}</svg>`);

/** 진행률의 한 해상도. 줄 수가 많을수록 면의 색에 가깝다. */
export function band(inks: Inks, solid: string, count: number, share: number): string {
  const cells = Array.from({ length: count * INKS }, (_, index) => [index % INKS, Math.floor(index / INKS)] as const);
  return draw(INKS, count, cells.map(([x, y]) => stroke(mix(inkAt(inks, x, y), solid, share), 0.92, [`M${x + 0.5} ${y + 0.5}h0`])).join(""), `width="${(48 / count) * INKS}" height="48"`);
}

/** 옮겨 가는 면과 줄이 남기는 꼬리의 폭(px). */
export const TAIL = 220;
interface Tail { inks: Inks; solid: string; tall: number; rows: readonly number[]; isRight: boolean }
/** 몸에 닿은 쪽은 잔 점이 붙어 있고, 멀어질수록 굵고 성기다. `rows`는 몸에서부터 차례로 쓸 줄 수다. */
export function tail({ inks, solid, tall, rows, isRight }: Tail): string {
  const groups = new Map<string, string[]>();
  const isLine = tall < 8;
  let x = 0;
  for (let column = 0; x < TAIL; column += 1) {
    const count = rows[Math.floor(column / 2)] ?? Math.min(...rows), size = tall / count, far = Math.min(1, x / 90), step = isLine ? 3 + far * 5 : size;
    for (let row = 0; row < count; row += 1) {
      const key = `${mix(solid, inkAt(inks, column, row), Math.min(1, far * 1.7))} ${round(size * (1.12 - far * 0.24))}`;
      groups.set(key, [...(groups.get(key) ?? []), `M${round(x + step / 2)} ${round((row + 0.5) * size)}h0`]);
    }
    x += step;
  }
  const content = [...groups].map(([key, points]) => {
    const [color = "", width] = key.split(" ");
    return stroke(color, Number(width), points);
  }).join("");
  return draw(TAIL, tall, isRight ? content : `<g transform="matrix(-1 0 0 1 ${TAIL} 0)">${content}</g>`, `width="${TAIL}" height="${tall}" preserveAspectRatio="none"`);
}

/** 움직임을 줄인 화면의 스피너. 점이 가장 잔 때의 한 장면이다. */
export function wheel(inks: Inks, solid: string): string {
  const count = 7;
  const points = Array.from({ length: count * count }, (_, index) => [index % count, Math.floor(index / count)] as const).filter(([x, y]) => Math.hypot(((x + 0.5) / count) * 2 - 1, ((y + 0.5) / count) * 2 - 1) <= 1 - 0.2 / count);
  return draw(count, count, points.map(([x, y]) => {
    const at = ((Math.atan2(y - 3, x - 3) / (Math.PI * 2) + 1) % 1) * INKS, near = Math.floor(at);
    return stroke(mix(mix(pickInk(inks, near), pickInk(inks, near + 1), at - near), solid, 0.55), 0.9, [`M${x + 0.5} ${y + 0.5}h0`]);
  }).join(""));
}
