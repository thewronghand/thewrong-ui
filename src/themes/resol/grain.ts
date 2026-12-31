import { svgUrl } from "@/themes/svg-url";

/**
 * 해상도를 바꾸는 장면. 요소를 칸으로 나눠 칸마다 점 하나를 남기고, 칸을 잘게 하며 원래 모습으로 돌아간다.
 * 창에는 점 마스크를, 그 안의 내용에는 흐림을 걸면 점마다 한 색이 된다. 창까지 흐리면 점이 공처럼 보인다.
 */

export const ui = (...names: string[]) => (names.length === 1 ? `[data-ui="${names[0]}"]` : `:is(${names.map((name) => `[data-ui="${name}"]`).join(", ")})`);
/** 테마의 빠르기를 따르는 시간. 움직임을 줄이면 0이 된다. */
export const t = (ms: number) => `calc(${ms}ms * var(--resol-pace))`;

/** 칸 크기(px)의 순서. 굵은 것부터다. */
const FINER = [36, 28, 22, 17, 14, 11, 9, 7, 6, 5, 4, 3];
const COARSER = [3, 4, 6, 9, 14, 22, 36];
/** 큰 면이 짧은 동안 펼쳐지는 창은 장면을 줄인다. */
const NEAR = [18, 11, 7, 5, 3];

export const blur = (cell: number) => `filter: blur(${(cell < 12 ? cell * 0.4 : cell * 0.6).toFixed(1)}px);`;
/** 점 모양 구멍. 움직이는 장면에만 적어, 멈춘 화면에는 마스크가 남지 않는다. */
export const holes = (cell: number, reach = 92) => `mask: radial-gradient(circle closest-side, #000 ${reach}%, #0000 ${reach + 6}%) 0 0 / ${cell}px ${cell}px;`;
/** 점에 입히는 색. 점과 같은 때에 바뀌도록 가상 요소가 제 키프레임을 가진다. */
export const hue = (cell: number, strength = Math.min(0.8, cell / 11)) => `background-size: ${cell * 3}px ${cell * 3}px; opacity: ${strength.toFixed(2)};`;
export const TINT = `content: ""; position: absolute; z-index: 3; inset: 0; pointer-events: none; background: var(--resol-hues) 0 0 / 9px 9px; image-rendering: pixelated; mix-blend-mode: var(--resol-hue-mode); opacity: 0;`;
/** 색 점 무늬. 칸 하나의 크기를 준다. */
export const dots = (cell: number) => `var(--resol-dots) 0 0 / ${cell * 3}px ${cell * 3}px`;

/** 칸마다 가운데 한 점을 뽑아 칸 크기로 키운다. 흐림보다 또렷하지만 무거워, 넓지 않고 오래 보이는 차트와 덮개에만 쓴다. */
export const pick = (cell: number) => {
  const half = Math.floor(cell / 2);
  const filter = `<filter id="a" x="0" y="0" width="100%" height="100%" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="${(cell * 0.3).toFixed(1)}" result="b"/><feFlood x="${half}" y="${half}" width="1" height="1"/><feComposite x="0" y="0" width="${cell}" height="${cell}"/><feTile result="c"/><feComposite in="b" in2="c" operator="in"/><feMorphology operator="dilate" radius="${cell / 2}"/></filter>`;
  return `filter: ${svgUrl(`<svg xmlns="http://www.w3.org/2000/svg">${filter}</svg>`).replace('")', '#a")')};`;
};

/** 칸마다 `write`를 적은 장면들. `hold`(%)까지 고르게 나누고 그 뒤에 `end`를 적는다. */
export const scenes = (cells: readonly number[], hold: number, write: (cell: number) => string, end: string) =>
  `${cells.map((cell, index) => `${((index / cells.length) * hold).toFixed(1)}% { ${write(cell)} }`).join(" ")} ${hold < 100 ? `${hold}%, ` : ""}to { ${end} }`;
/** 점, 내용의 흐림, 점의 색을 한 벌로 만든다. 이름은 `resol-이름`, `-soft`, `-tint`다. */
const trio = (name: string, cells: readonly number[], hold: number, last?: number) => `
@keyframes resol-${name} { ${scenes(cells, hold, holes, last ? holes(last) : "mask: none;")} }
@keyframes resol-${name}-soft { ${scenes(cells, hold, blur, last ? blur(last) : "filter: none;")} }
@keyframes resol-${name}-tint { ${scenes(cells, hold, hue, last ? hue(last) : "opacity: 0;")} }`;

const TAP = [[0, 3], [14, 4], [48, 3]] as const;
const tap = (write: (cell: number) => string, end: string) => `${TAP.map(([when, cell]) => `${when}% { ${write(cell)} }`).join(" ")} 82%, to { ${end} }`;

export const GRAIN_KEYFRAMES = `${trio("clear", FINER, 88)}${trio("near", NEAR, 88)}${trio("coarse", COARSER, 92, 36)}
${["a", "b"].map((name) => `@keyframes resol-tap-${name} { ${tap((cell) => `${blur(cell)} ${holes(cell, 98)}`, "filter: none; mask: none;")} }
@keyframes resol-tap-tint-${name} { ${tap((cell) => hue(cell, 0.35), "opacity: 0;")} }`).join("\n")}
@keyframes resol-small { ${scenes([9, 6, 4, 3], 84, holes, "mask: none;")} }
@keyframes resol-turn { ${scenes([9, 7, 5, 4, 3], 90, (cell) => `${blur(cell)} ${holes(cell)}`, "filter: none; mask: none;")} }
@keyframes resol-show { from { opacity: 0; } }
@keyframes resol-hide { to { opacity: 0; } }`;

/** 점이 잘아지며 한 면이 되는 채움. 줄 수는 요소의 높이(`--resol-tall`)를 나눈 수다. */
const STEPS = 15;
const rows = (from: number, to: number, index: number) => Math.round(from * (to / from) ** (index / (STEPS - 1)));
const grown = (count: number, share: number, reach: number) => {
  const cell = `calc(var(--resol-tall) / ${count})`, trio = `calc(3 * var(--resol-tall) / ${count})`, solid = `color-mix(in srgb, var(--resol-solid) ${Math.round(share * 100)}%, #0000)`;
  return `background: linear-gradient(${solid} 0 0), var(--resol-hues) 0 0 / ${trio} ${trio}; mask: radial-gradient(circle closest-side, #000 ${reach}%, #0000 ${reach + 6}%) 0 0 / ${cell} ${cell};`;
};
const fill = Array.from({ length: STEPS }, (_, index) => {
  const at = (index / (STEPS - 1)) * 0.86;
  return `${(at * 100).toFixed(1)}% { ${grown(rows(2, 8, index), at * 0.75, 92)} }`;
}).join(" ");
const swell = ([[90, 0.8, 104], [94, 0.9, 122], [97, 0.97, 140]] as const).map(([when, share, reach]) => `${when}% { ${grown(8, share, reach)} }`).join(" ");
const seed = Array.from({ length: STEPS }, (_, index) => {
  const at = index / (STEPS - 1), count = rows(4, 1, index);
  return `${(at * 96).toFixed(1)}% { ${grown(count, count === 1 ? at : at ** 2, 86)} }`;
}).join(" ");
/** 멈춘 모습은 요소가 따로 적는다. 채움은 한 면, 라디오는 한 알이다. */
export const FILL_KEYFRAMES = `
@keyframes resol-fill { ${fill} ${swell} to { background: var(--resol-solid); mask: none; } }
@keyframes resol-seed { ${seed} }`;
export const FILLED = "background: var(--resol-solid);";
