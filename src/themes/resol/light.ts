import { IN_DARK } from "@/theme/scope";
import { GROUND_INSIDE } from "@/themes/ground";

import { ui } from "./grain";
import { band, hues, spots, tail, wheel } from "./images";
import { LOOPS } from "./loops";

/** 테마가 쓰는 색과 그림. 또렷할 때는 무채색 한 면이고, 굵을 때만 색이 갈라져 보인다. 다크는 빛(빨강, 초록, 파랑), 라이트는 잉크(청록, 자홍, 노랑)다. */

type Mode = "light" | "dark";
interface Tone { solid: string; /** 채움과 꼬리의 점 */ inks: [string, string, string]; /** 글과 창에 입히는 옅은 점 */ soft: [string, string, string]; /** 목록에서 지나온 자리 */ faint: [string, string, string]; more: Record<string, string> }
const TONES: Record<Mode, Tone> = {
  dark: {
    solid: "#f1f1ef", inks: ["#ff5f52", "#3fcf7f", "#5b93ff"], soft: ["#ff8a80", "#8be3ae", "#93b6ff"], faint: ["#4f3e3d", "#3b4c42", "#3d465a"],
    more: { on: "#1b1b1d", line: "#ffffff", quiet: "#424246", track: "#424246", well: "#19191b", locked: "#242427", off: "#4c4c50", "hue-mode": "multiply", warm: "#55262a", "warm-text": "#ffbdb8" },
  },
  light: {
    solid: "#1d1d1f", inks: ["#00a3d4", "#d8327f", "#f0b400"], soft: ["#0089b3", "#b81f66", "#b98a00"], faint: ["#b9d3dc", "#e2bfce", "#e0d4b0"],
    more: { on: "#ffffff", line: "#1d1d1f", quiet: "#d0d0d3", track: "#d0d0d3", well: "#ffffff", locked: "#ebebed", off: "#bababd", "hue-mode": "screen", warm: "#f2cfcf", "warm-text": "#8a1a20" },
  },
};
/** 진행률에서 굵은 점부터 잔 점까지의 줄 수. */
export const BARS = [1, 2, 3, 4];

const values = (mode: Mode) => {
  const { solid, inks, soft, faint, more } = TONES[mode];
  const tails = ([["left", false], ["right", true]] as const).flatMap(([side, isRight]) => [
    [`tail-${side}`, tail({ inks, solid, tall: 32, rows: [8, 6, 5, 4, 3, 2], isRight })],
    [`line-${side}`, tail({ inks, solid, tall: 3, rows: [1], isRight })],
  ] as const);
  const images = { hues: hues(soft), dots: spots(soft), faint: spots(faint), ...Object.fromEntries(BARS.map((rows, index) => [`bar-${rows}`, band(inks, solid, rows, index * 0.22)])), ...Object.fromEntries(tails) };
  return Object.entries({ solid, ...more, ...Object.fromEntries(soft.map((ink, index) => [`ink-${index}`, ink])), ...images }).map(([name, value]) => `--resol-${name}: ${value};`).join(" ");
};
const loops = (mode: Mode) => `--resol-spin: ${LOOPS[mode].spin}; --resol-bone: ${LOOPS[mode].bone} 0 0 / 36px 36px;`;
const still = (mode: Mode) => `--resol-spin: ${wheel(TONES[mode].inks, TONES[mode].solid)}; --resol-bone: radial-gradient(circle closest-side, var(--resol-quiet) 92%, #0000) 0 0 / 18px 18px;`;
/** 면이 제 밝기에 맞춰 바꾸는 값의 이름. */
export const IMAGES = `${values("light")} ${loops("light")}`;

/** 글자색으로 채운 면. 이 테마에서는 모두 화면의 모드와 반대로 밝거나 어둡다. */
export const SENT = `${ui("chat-bubble")}[data-side="sent"]`;
export const TOAST = ui("toast", "action-toast");
export const FACES = `:is(${SENT}, ${ui("toast", "action-toast", "tooltip")})`;

export const ON = ':not(:disabled, [aria-disabled="true"], [data-pending], [data-disabled], [data-loading])';
export const OFF = ':is(:disabled, [data-disabled], [aria-disabled="true"], [data-pending], [data-loading])';
export const HOMES = ":theme:where(:root, [data-theme], .light, .dark)";
const HOME: Record<Mode, string> = {
  light: `${HOMES}, ${FACES}:theme${IN_DARK} ${GROUND_INSIDE}`,
  dark: `${HOMES}${IN_DARK}, ${FACES}:theme:not(${IN_DARK}) ${GROUND_INSIDE}`,
};
const each = (write: (mode: Mode) => string) => (["light", "dark"] as const).map((mode) => `${HOME[mode]} { ${write(mode)} }`).join("\n");

export const LIGHT = `
${HOMES} { --resol-pace: var(--motion-scale); }
${each(values)}
@media (prefers-reduced-motion: no-preference) {
${each(loops)}
}
@media (prefers-reduced-motion: reduce) {
${each(still)}
${HOMES} { --resol-pace: 0; }
}`;

/** 전환과 애니메이션으로 움직이는 값. 등록해야 사이 값을 그린다. */
const register = (syntax: string, inherits: boolean, initial: string, names: readonly string[]) =>
  names.map((name) => `@property --resol-${name} { syntax: "<${syntax}>"; inherits: ${inherits}; initial-value: ${initial}; }`);
export const PROPERTIES = [
  ...register("length", false, "0px", ["from", "to", "last-from", "last-to"]),
  ...register("number", false, "0", ["edge-x", "edge-y", "lit"]),
  ...register("number", true, "0", ["head", "v1", "v2", "v3", "body", "late", "late-start", "late-end", "score"]),
].join("\n");
