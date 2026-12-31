import { IN_DARK } from "@/theme/scope";
import { GROUND_INSIDE } from "@/themes/ground";

import { across, glow, halo, LOOP, ramp, ripple, sky, sun, wave } from "./images";

/** 노을과 네온의 색, 그리고 규칙이 함께 쓰는 조각. */

type Mode = "light" | "dark";

/** 노을 위에 놓는 글자. 노을은 강조색을 바꿔도 그대로이므로 토큰을 쓰지 않는다. */
export const NIGHT_INK = "#1d0b38";
/** 해 위에 놓이는 글자와 표시가 `fg-on-primary`를 직접 쓰는 자리. 강조색이나 놓인 면을 따라가면 해에 묻힌다. */
export const ON_SUN = `--color-fg-on-primary: ${NIGHT_INK};`;
/** 노을의 어디에 놓여도 `NIGHT_INK`가 읽히는 밝기만 쓴다. */
const SUNSET = ["#ff4f8b", "#ff7a59", "#ffab3d", "#ffd75e", "#ffab3d", "#ff7a59"];
/** 밤하늘에서 땅거미까지. 앞의 두 칸은 쉬고 있을 때의 면이라 자리마다 다르게 넣는다. */
const DUSK = { light: ["#ffe6ee", "#ffc9da", "#ffb09e", "#ffc9da", "#ffe6ee"], dark: ["#3a2a86", "#6b2c9f", "#a72f92", "#6b2c9f", "#3a2a86"] };
const RAISED = { light: "#fdf1f6", dark: "#262056" };
const ACROSS = { light: ["#b98be0", "#e06bb4", "#ff4f8b", "#ff7a59", "#ffab3d", "#ffc53d"], dark: ["#5b2a9c", "#b52f95", "#ff4f8b", "#ff7a59", "#ffab3d", "#ffd75e"] };
const STILL = { light: ["#efd5e1", "#efd5e1", "#e4bfd2", "#efd5e1"], dark: ["#2a2360", "#2a2360", "#3c3080", "#2a2360"] };
/**
 * 차트가 쓰는 색 토큰과 그림. 도움말은 차트가 아니라 문서의 끝에 그려져 면에서 다시 정한 색을 물려받지 못한다.
 * 그래서 색으로 채운 면 안의 차트는 화면의 색을 그대로 쓰고, 제 바탕을 깐다(`ground.ts`).
 */
const CHART_TOKENS = ["bg-surface", "bg-muted", "fg-default", "fg-muted", "border-subtle", "icon-secondary", "focus-primary", "success-fg", "warning-fg", "error-fg", "info-fg"].map((name) => `--color-${name}`);
const CHART_VALUES = [...CHART_TOKENS, "--synth-across", "--synth-up", "--synth-top"];
const kept = (name: string) => name.replace("--", "--synth-page-");
const KEEP_PAGE = CHART_VALUES.map((name) => `${kept(name)}: var(${name});`).join(" ");
export const USE_PAGE = CHART_VALUES.map((name) => `${name}: var(${kept(name)});`).join(" ");
export const SPIN_FRAMES = 20;
const RISE_FRAMES = 12;

export const ui = (...names: string[]) => (names.length === 1 ? `[data-ui="${names[0]}"]` : `:is(${names.map((name) => `[data-ui="${name}"]`).join(", ")})`);
/** 색으로 채운 면. */
export const SENT = `${ui("chat-bubble")}[data-side="sent"]`;
export const TOAST = ui("toast", "action-toast");

const TOAST_LINES: [number, number][] = [[2, 4], [5.8, 7]];
const inks: Record<Mode, Record<string, string>> = {
  light: { raised: "var(--color-bg-surface)", near: "#e8603c", mid: "#d8337a", far: "#8a4fc4", edge: "#d77fb0", warn: "#d98a00", halo: halo("#ff7a9f", "#c79be0", 24), "halo-small": halo("#dba3c9", "#d9bfe6", 12), "halo-toast": halo("#ff7a9f", "#c79be0", 8, TOAST_LINES), star: "#f09a2c", "veil-near": glow("#ff8fa8", 96, 0.34, 1.6), "veil-far": glow("#c79be0", 240, 0.5, 1.4) },
  dark: { raised: "var(--color-bg-subtle)", near: "#ff7a59", mid: "#ff4f8b", far: "#9a4fe0", edge: "#a03a9c", warn: "#ffd75e", halo: halo("#ff4f8b", "#7a35c9", 24), "halo-small": halo("#8a2fa0", "#5a2b96", 12), "halo-toast": halo("#ff4f8b", "#7a35c9", 8, TOAST_LINES), star: "#f09a2c", "veil-near": glow("#a72f92", 96, 0.34, 1.6), "veil-far": glow("#3a2a86", 240, 0.5, 1.4) },
};
const values = (mode: Mode) =>
  Object.entries({
    ...inks[mode],
    dusk: sky([RAISED[mode], RAISED[mode], ...DUSK[mode], RAISED[mode]]),
    "dusk-open": sky(["#0000", "#0000", ...DUSK[mode], "#0000"]),
    across: across(ACROSS[mode]),
    up: ramp([...ACROSS[mode]].reverse(), 192),
    top: ACROSS[mode][5],
    still: sky(STILL[mode]),
  }).map(([name, value]) => `--synth-${name}: ${value};`).join(" ");

const HOMES = ":theme:where(:root, [data-theme], .light, .dark)";
/** 화면의 모드와 반대로 밝거나 어두운 면. 안에 놓은 것은 면에 맞는 쪽의 그림을 쓴다. */
const BRIGHT = [`${SENT}:theme`, `${ui("tooltip")}:theme${IN_DARK}`];
const DIM = [`${TOAST}:theme`, `${ui("tooltip")}:theme:not(${IN_DARK})`];
const inside = (faces: readonly string[]) => faces.map((face) => `${face} ${GROUND_INSIDE}`).join(", ");
export const LIGHT = `
:theme:where(:root, [data-theme]) {
  --synth-sky: ${sky(SUNSET)}; --synth-wave: ${wave()}; --synth-ripple: ${ripple()};
  --synth-spin: ${sun({ size: 24, frames: SPIN_FRAMES, bars: 3, look: (frame) => ({ move: frame / SPIN_FRAMES, from: 0.3 }) })};
  --synth-spin-large: ${sun({ size: 72, frames: SPIN_FRAMES, bars: 5, look: (frame) => ({ move: frame / SPIN_FRAMES, from: 0.34 }) })};
  --synth-rise: ${sun({ size: 22, frames: RISE_FRAMES, bars: 4, look: (frame) => ({ move: 0.55, from: 0.12 + 0.88 * (frame / (RISE_FRAMES - 1)) }) })};
}
${HOMES} { --synth-pace: var(--motion-scale); ${values("light")} ${KEEP_PAGE} }
${HOMES}${IN_DARK}, ${inside(DIM)} { ${values("dark")} }
${inside(BRIGHT)} { ${values("light")} }
@media (prefers-reduced-motion: reduce) { ${HOMES} { --synth-pace: 0; } }`;

/** 전환과 애니메이션으로 움직이는 값. 등록해야 사이 값을 그린다. 자주 바뀌므로 안쪽 요소가 읽는 것만 물려준다. */
const register = (syntax: string, inherits: boolean, initial: string, names: readonly string[]) =>
  names.map((name) => `@property --synth-${name} { syntax: "<${syntax}>"; inherits: ${inherits}; initial-value: ${initial}; }`);
export const PROPERTIES = [
  ...register("length", false, "0px", ["y", "thick"]),
  ...register("length", false, "5px", ["gap"]),
  ...register("number", false, "1", ["open"]),
  ...register("number", false, "0", ["late"]),
  ...register("number", true, "0", ["low", "high"]),
  ...register("length", true, "0px", ["from", "to"]),
  '@property --synth-moving { syntax: "*"; inherits: false; }',
].join("\n");

/** 테마의 빠르기를 따르는 시간. 움직임을 줄이면 0이 된다. */
export const t = (ms: number) => `calc(${ms}ms * var(--synth-pace))`;
export const OUT = "cubic-bezier(.2,.8,.3,1)";
export const SOFT = "cubic-bezier(.45,.05,.3,1)";
export const ON = ':not(:disabled, [aria-disabled="true"], [data-pending], [data-disabled], [data-loading])';

/** 누를 수 없는 것. */
export const OFF = ':is(:disabled, [data-disabled])';

/** 네온 선의 색. 가까운 쪽부터 주황, 분홍, 보라다. */
export const [CORAL, ROSE, VIOLET] = ["near", "mid", "far"].map((name) => `var(--synth-${name})`) as [string, string, string];
/** 가로살이 잘린 작은 해. 틈도 색으로 칠해 위에 놓인 글자와 체크가 끊기지 않는다. */
export const DISC = "linear-gradient(#ffdc6b 34%, #ffb648 0 52%, #d0489a 0 56%, #ff8a55 0 69%, #c23a94 0 75%, #ff6a72 0 86%, #a72f92 0 94%, #ff4f8b 0)";
/** 하늘을 보는 창. `--synth-y`만큼 넘긴다. */
export const see = (image: string, value = "var(--synth-y)") => `background: var(--synth-${image}) 0 calc(-1 * ${value}) / 100% ${LOOP}px repeat border-box;`;
export const ACROSS_FILL = "var(--synth-across)";

interface Blinds { way?: string; count?: number; step?: number }
/** 가로살이 굵어지며 면이 드러난다. `--synth-open`이 1이면 모두 보인다. */
export const blinds = ({ way = "to bottom", count = 14, step = 9 }: Blinds = {}) => {
  const front = `(var(--synth-open) * (100% + ${count * step}px) - ${count * step}px)`;
  const slats = Array.from({ length: count }, (_, index) => {
    const from = index * step;
    const thick = step * (1 - (index + 1) / (count + 1));
    return `#0000 calc(${front} + ${from}px), #000 0 calc(${front} + ${(from + thick).toFixed(2)}px)`;
  });
  return `linear-gradient(${way}, #000 calc(${front}), ${slats.join(", ")}, #0000 0)`;
};
/** 여닫는 동안에만 거는 마스크. 늘 걸어 두면 Safari가 창 둘레의 네온 선까지 지운다. */
export const veil = (options?: Blinds) => `mask: var(--synth-moving) ${blinds(options)} no-clip;`;

/** 컴포넌트가 켜는 포커스 링. 그림자를 새로 적는 자리에 함께 적어 링을 지우지 않는다. */
export const FOCUS_RING = "var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000)";
/** 어느 바탕에서든 보이는 옅은 면. */
export const wash = (share: number, color = "var(--color-fg-default)") => `color-mix(in srgb, ${color} ${share}%, transparent)`;

/** 누른 뒤에 한 번 퍼지고 꺼지는 네온 선. */
export const RING = `synth-ring ${t(460)} ${OUT}`;

/** 닫힌 토스트는 지워지기까지 1초쯤 남으므로 끝에서 완전히 숨긴다. */
export const LIGHT_KEYFRAMES = `
@keyframes synth-open { from { --synth-open: 0; } from, 99.9% { --synth-moving: ; } to { --synth-open: 1; } }
@keyframes synth-close { from { --synth-open: 1; } from, to { --synth-moving: ; } 95% { opacity: 1; } to { --synth-open: 0; opacity: 0; } }
@keyframes synth-ring { from { outline: 2px solid ${CORAL}; outline-offset: -1px; } 55% { outline: 2px solid ${ROSE}; } to { outline: 1px solid #0000; outline-offset: 7px; } }
@keyframes synth-rise { from { translate: 0 102%; } }`;
