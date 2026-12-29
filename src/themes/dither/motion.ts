import { svgUrl } from "@/themes/svg-url";

import { EDGES, FADE, MIST, SCENES } from "./images";

/** 디더링의 한 칸(px). 그림의 1px도 화면에서는 한 칸이다. */
export const CELL = 4;
export const cells = (count: number) => `${count * CELL}px`;
/** 제자리에서 켜지는 그림의 한 변. */
export const TILE = cells(32);
/** 여러 단계를 세로로 이은 그림의 마지막 단계 번호. */
export const LAST_STEP = 10;
/** 모달과 드로어는 백드롭이 먼저 어두워진 뒤에 켜진다. */
export const LAG = "90ms";

export const ui = (name: string) => `[data-ui="${name}"]`;
export const any = (...names: string[]) => `:is(${names.map(ui).join(", ")})`;

/** 어두운 화면에서 다른 그림을 쓰는 것. 이름표마다 `components`에서 짝으로 고른다. */
const PAIRED = ["hover", "rest", "lift", "spray", "graze", "speck"] as const;
type Paired = (typeof PAIRED)[number];
export const image = (name: string) => `var(--dither-${name})`;
export const pair = (...names: (Paired | (string & {}))[]): [string, string] => {
  const list = (mode: "light" | "dark") => names.map((name) => image((PAIRED as readonly string[]).includes(name) ? `${name}-${mode}` : name)).join(", ");
  return [list("light"), list("dark")];
};

/** 스크롤한 자리를 재는 이름. 한 부모 안에서 이름이 겹치면 브라우저가 둘 다 재지 않으므로, 나란한 둘째(`next`)와 페이지 전체(`page`)를 따로 둔다. */
export type Place = "first" | "next" | "page";
const NEAR_PLACES = ["first", "next"] as const;
/**
 * 스크롤한 자리를 재는 애니메이션. 시간(1s)은 스크롤한 길이에 맞춰 늘어나므로 뜻이 없지만, 없으면 WebKit이 끝 값에 굳는다.
 * 끝을 1px 넘겨 두어, 바닥에 닿을 때마다 애니메이션이 끝났다는 이벤트가 앱으로 올라가지 않게 한다.
 */
const watch = (animations: readonly string[], places: readonly Place[] = NEAR_PLACES) =>
  `animation: ${[...animations, ...places.map((place) => `dither-${place} 1s linear both`)].join(", ")}; animation-timeline: ${[...animations.map(() => "auto"), ...places.map((place) => (place === "page" ? "scroll(root)" : `--dither-${place}`))].join(", ")}; animation-range: 0% calc(100% + 1px);`;
/** 안쪽 상자가 내놓은 이름을 이 요소에 가둔다. */
export const SCOPE = `timeline-scope: ${NEAR_PLACES.map((place) => `--dither-${place}`).join(", ")};`;
/** 안쪽 `.ui-scrollbar`가 스크롤한 자리를 잰다. 여는 움직임이 있는 창은 그 움직임을 넘겨 함께 적는다(scroll.ts). */
export const alsoWatch = (...animations: string[]) => `${watch(animations)} ${SCOPE}`;
/** 앱의 요소에 거는 것은 앞의 여덟 칸을 비운다. 앱이 `animation-name`이나 `transition-property`처럼 낱개로 적으면 앞 칸부터 바뀌므로, 막대의 타임라인과 곡선이 앱의 것에 붙지 않는다. */
const spare = (empty: string) => Array.from({ length: 8 }, () => empty);
export const WATCH = watch(spare("none"));
export const WATCH_PAGE = watch(spare("none"), ["page"]);
/** 스크롤하는 요소가 그 자리를 늦게 따라가는 전환. 다른 전환이 있는 목록은 그 뒤에 이것을 잇는다. */
export const TRAIL = "--dither-lagged 520ms cubic-bezier(0.3, 0.3, 0.3, 1)";
/** 앱의 요소에 거는 전환. `all`은 `transition-duration`만 적은 앱의 것이 그대로 돌게 한다. */
export const APP_TRAIL = [...spare("all 0s"), TRAIL].join(", ");

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const png = (data: string) => `url("data:image/png;base64,${data}")`;
/** 긴 그림은 테마를 켠 요소에 한 번만 적고 나머지는 `var()`로 읽는다. */
export const IMAGES = `:theme:where(:root, [data-theme]) {
${[
  ...Object.entries(EDGES).map(([name, svg]) => [kebab(name), svgUrl(svg)]),
  ...Object.entries(SCENES).map(([name, data]) => [kebab(name), png(data)]),
  ...FADE.map((data, index) => [`fade-${index}`, png(data)]),
  ...MIST.map((data, index) => [`mist-${index}`, png(data)]),
].map(([name, value]) => `  --dither-${name}: ${value};`).join("\n")}
}`;

/** 전환과 애니메이션으로 움직이는 값. 등록해야 사이 값을 그린다. 이름은 앱 전체에서 하나라 `dither-`를 붙인다. */
const OWN = { lit: 0, open: 1, set: 1, ring: 1, grip: 0, scrolled: 0, lagged: 0, page: 0, new: 0 };
/** 가상 요소나 안쪽 요소가 읽는 값. lead가 앞서가고 fill이 뒤따른다. first와 next는 스크롤한 자리인데, WebKit이 물려주지 않는 변수의 애니메이션을 자식에 알리지 않아 여기에 둔다(scroll.ts). */
const SHARED = { lead: 0, fill: 0, live: 0, first: 0, next: 0 };
const EDGE_LENGTHS = ["lead-start", "lead-end", "fill-start", "fill-end"];
export const PROPERTIES = [
  ...Object.entries(OWN).map(([name, initial]) => [name, "number", false, initial] as const),
  ...Object.entries(SHARED).map(([name, initial]) => [name, "number", true, initial] as const),
  ...EDGE_LENGTHS.map((name) => [name, "length", true, "0px"] as const),
].map(([name, syntax, inherits, initial]) => `@property --dither-${name} { syntax: "<${syntax}>"; inherits: ${inherits}; initial-value: ${initial}; }`)
  // 켜지는 동안에만 빈 값이 있다. 값이 없으면 이것을 쓴 변수도 없는 것이 되어 대신 쓸 값으로 넘어간다.
  .concat('@property --dither-busy { syntax: "*"; inherits: false; }').join("\n");

/** 물려받는 속성이라 요소에 적으면 안쪽의 사진까지 거칠어진다. 켜지는 동안에만 건다. */
const SHARP = "from { image-rendering: pixelated; }";
const EMPTY = "linear-gradient(#0000 0 0)";
/** from~to% 동안 그림을 한 장씩 넘긴다. */
const flip = (name: string, count: number, from: number, to: number, { isReversed = false, under = "" } = {}) =>
  Array.from({ length: count }, (_, index) => `${(from + ((to - from) * index) / count).toFixed(1)}% { mask-image: ${image(`${name}-${isReversed ? count - 1 - index : index}`)}${under}; }`).join(" ");
const wipe = (name: string, curve: string, at: number, mask = "mask-image: var(--dither-sheet)") =>
  `@keyframes dither-${name} { 0% { --dither-open: 0; --dither-set: 0; ${mask}; animation-timing-function: ${curve}; } ${at}% { --dither-open: 1; } 99.9% { ${mask}; } to { --dither-open: 1; --dither-set: 1; } }`;

export const KEYFRAMES = [
  `@keyframes dither-fade { ${SHARP} ${flip("fade", FADE.length, 0, 92)} 92%, to { mask-image: none; } }`,
  `@keyframes dither-arrive { ${SHARP} ${flip("fade", FADE.length, 0, 92, { under: ", linear-gradient(#000 0 0)" })} 92%, to { mask-image: none; } }`,
  `@keyframes dither-spread { ${SHARP} ${FADE.map((_, index) => `${((92 * index) / FADE.length).toFixed(1)}% { --dither-frame: ${image(`fade-${index}`)}; }`).join(" ")} 92%, to { --dither-frame: none; } }`,
  `@keyframes dither-fade-out { ${SHARP} ${flip("fade", FADE.length, 0, 92, { isReversed: true })} 92%, to { mask-image: ${EMPTY}; } }`,
  `@keyframes dither-mist { ${SHARP} 0% { mask-image: ${EMPTY}; } ${flip("mist", MIST.length, 2, 100)} }`,
  `@keyframes dither-mist-out { ${SHARP} ${flip("mist", MIST.length, 0, 92, { isReversed: true })} 92%, to { mask-image: ${EMPTY}; } }`,
  wipe("wipe", "cubic-bezier(0.2, 0.5, 0.4, 1)", 70),
  wipe("attach", "cubic-bezier(0.2, 0.5, 0.4, 1)", 70, "--dither-busy: "),
  wipe("drift", "cubic-bezier(0.3, 0.35, 0.6, 1)", 80),
  "@keyframes dither-unwipe { from { --dither-open: 1; --dither-set: 1; mask-image: var(--dither-sheet); } 70% { --dither-set: 0; } to { --dither-open: 0; --dither-set: 0; mask-image: var(--dither-sheet); } }",
  "@keyframes dither-stay { from, to { transform: none; } }",
  "@keyframes dither-spin { to { mask-position: 0 calc(100% * 36 / 35); } }",
  `@keyframes dither-simmer { ${[[0, 0], [17, 5], [33, 11], [50, 2], [67, 8], [83, 14]].map(([at, row]) => `${at}% { mask-position: 0 ${cells(-row!)}; }`).join(" ")} }`,
  "@keyframes dither-run { from { --dither-lead: 0; --dither-fill: -0.45; } to { --dither-lead: 1.5; --dither-fill: 1.05; } }",
  "@keyframes dither-pass { from { --dither-lead: 0; --dither-fill: -0.4; } to { --dither-lead: 1.4; --dither-fill: 1; } }",
  "@keyframes dither-live { to { --dither-live: 1; } }",
  ...["first", "next", "page"].map((place) => `@keyframes dither-${place} { to { --dither-${place}: 1000; } }`),
  "@keyframes dither-hold { from, to { visibility: visible; } }",
  "@keyframes dither-dim { from { opacity: 0; } }",
  "@keyframes dither-undim { to { opacity: 0; } }",
  "@keyframes dither-graze { 0%, to { opacity: 0; } 45% { opacity: 0.1; } }",
].join("\n");

/** 강조색을 반투명하게 쓴 칸. far가 먼저 지나가고 near가 뒤따른다. */
const mix = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, transparent)`;
export const FAR = mix("var(--color-primary-indicator)", 28);
export const NEAR = mix("var(--color-primary-indicator)", 58);
export const PALE = mix("var(--color-primary-indicator)", 14);

/** `components`에서 고른 점무늬(speck)를 깐다. 안쪽 가상 요소는 `background: inherit`로 물려받는다. */
export const SPECK = `background-size: ${cells(48)} ${cells(16)}; image-rendering: pixelated;`;

/** 겹쳐 그릴 가상 요소의 기준이 된다. `position`을 적으면 앱이 클래스로 준 `absolute`를 덮는다. */
export const HOLD = "perspective: 1000px;";
export const LAYER = 'content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;';

/** 값(0~1)이 차오르는 길이를 칸에 맞춘다. 경계가 흩어지는 폭만큼 더 가야 끝까지 찬다. */
export const reach = (value: string, band: number) => `round(up, calc(${value} * (100% + ${cells(band)})), ${cells(1)})`;
/** 한쪽에서 차오르는 마스크. */
export const fillRight = (value: string, name = "fill-right", band = 5) => `${image(name)} 0 0 / ${reach(value, band)} 100% no-repeat`;
export const fillUp = (value: string) => `${image("fill-up")} 0 100% / 100% ${reach(value, 5)} no-repeat`;
/** 값에 따라 제자리에서 켜지는 마스크. */
export const still = (value: string) => `${image("still")} 0 calc(${cells(-32)} * round(${value} * ${LAST_STEP}, 1)) / ${TILE} auto repeat-x`;
/** 두 경계 사이만 남긴 덩어리가 지나간다. */
export const passing = `mask: ${fillRight("max(0, var(--dither-fill))", "right", 10)}, ${fillRight("max(0, var(--dither-lead))", "right", 10)}; mask-composite: exclude;`;

/** 줄마다 칸이 켜지는 차례. 여섯 칸을 단위로 되풀이한다. */
const ORDERS = [[2, 5, 0, 3, 1], [4, 1, 3, 0, 5]];
/**
 * 강조색을 따르는 채움의 배경 층. 오른쪽 끝 다섯 칸은 단계마다 폭이 달라 흩어지고, 무늬는 왼쪽에 붙어 칸이 제자리에 있다.
 * `at`은 채움의 세로 자리다.
 */
export function fillLayers(width: string, color: string, rows: 1 | 2, at = "0px") {
  const down = (row: number) => (at === "0px" ? cells(row) : at);
  const layers = ORDERS.slice(0, rows).flatMap((order, row) =>
    order.map((column, late) => ({
      image: `repeating-linear-gradient(90deg, #0000 0 ${cells(column)}, ${color} 0 ${cells(column + 1)}, #0000 0 ${cells(6)})`,
      size: `max(0px, ${width} - ${cells(late)}) ${cells(1)}`,
      position: `0 ${down(row)}`,
    })),
  );
  layers.push({ image: `linear-gradient(${color} 0 0)`, size: `max(0px, ${width} - ${cells(5)}) ${cells(rows)}`, position: `0 ${at}` });
  return { image: layers.map((layer) => layer.image).join(", "), size: layers.map((layer) => layer.size).join(", "), position: layers.map((layer) => layer.position).join(", ") };
}
