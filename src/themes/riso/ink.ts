import { IN_DARK } from "@/theme/scope";
import { svgUrl } from "@/themes/svg-url";

import { DOTS, SHADOWS } from "./images";

/**
 * 두 잉크와 망점. 파랑 판(`--riso-blue`)은 테마의 강조색이고 분홍 판(`--riso-pink`)은 늘 같다. 겹친 색(`--riso-over`)은 둘에서 계산하므로 이어받아 강조색을 바꿔도 따라 바뀐다.
 * 라이트는 종이에 겹쳐 짙어지고(multiply), 다크는 검은 종이에 겹쳐 밝아진다(screen).
 */

type Mode = "light" | "dark";
const MODES = ["light", "dark"] as const;

export const BLUE = { light: "#3f72b2", dark: "#8db5de" } as const;
export const PINK = { light: "#ee78ac", dark: "#b85c86" } as const;
/** 차례로 바탕, 면, 옅은 면. */
export const PAPER = { light: ["#e9ebef", "#f6f7f9", "#dfe2e8"], dark: ["#1c1b30", "#232239", "#2d2c47"] } as const;
/** 종이 위에 놓이는 옅은 망점. */
const SHADE = { light: "#cdcbd6", dark: "#45446b" };
/** 덮개에 얹는 옅은 파랑. */
const MIST = { light: "#b4c8e3", dark: "#3d4f7c" };

const channels = (hex: string) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16) / 255);
const blend = (mode: Mode, blue: number, pink: number) => (mode === "light" ? blue * pink : blue + pink - blue * pink);
/** 두 잉크가 겹친 색. 토큰은 대비를 검사할 수 있게 hex로 적는다. */
export const over = (mode: Mode) =>
  `#${channels(BLUE[mode]).map((blue, at) => Math.round(blend(mode, blue, channels(PINK[mode])[at]!) * 255).toString(16).padStart(2, "0")).join("")}`;

export const ui = (name: string) => `[data-ui="${name}"]`;
export const any = (...names: string[]) => `:is(${names.map(ui).join(", ")})`;
/** 테마의 빠르기를 따르는 시간. 움직임을 줄이면 0이 된다. */
export const t = (ms: number) => `calc(${ms}ms * var(--riso-pace))`;
export const gray = (value: string) => `hsl(0 0% calc(${value} * 100%))`;

/** 가상 요소로 그리는 판. 둘을 겹치는 곳은 `::before`가 파랑, `::after`가 분홍이다. */
export const PLATE = 'content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;';
export const OVER = "mix-blend-mode: var(--riso-blend);";
/** 점 위에 놓이는 글과 아이콘. 점은 섞지 않아야 분홍 그대로이고, 이 색은 그 분홍 위에서 읽힌다. */
export const ON_DOTS = `${["fg-subtle", "fg-muted", "fg-default", "fg-accent", "primary-fg", "icon-primary", "icon-secondary", "icon-tertiary"].map((name) => `--color-${name}: var(--riso-on-pink);`).join(" ")} color: var(--riso-on-pink);`;
/** 판의 기준이 된다. `position`을 적으면 앱이 클래스로 준 `absolute`를 덮는다. 섞기가 뒤의 글까지 번지지 않게 함께 가둔다. */
export const HOLD = "perspective: 1000px; isolation: isolate;";
/** 물려주지 않는 값을 가상 요소가 받는다. */
export const take = (...names: string[]) => names.map((name) => `--riso-${name}: inherit;`).join(" ");
/** 한쪽 잉크로 칠한 면. */
export const ink = (name: string) => `linear-gradient(var(--riso-${name}) 0 0)`;

/** 밝기를 문턱에서 끊어 색 하나로 칠한다. 색을 글자색에서 받을 수 없어 색마다 따로 둔다. */
const cut = (color: string) => {
  const [red, green, blue] = channels(color).map((value) => value.toFixed(3));
  return `${svgUrl(`<svg xmlns="http://www.w3.org/2000/svg"><filter id="f" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 ${red} 0 0 0 0 ${green} 0 0 0 0 ${blue} 14 0 0 0 -3.4"/></filter></svg>`).slice(0, -2)}#f")`;
};

/** 앱이 밝은 강조색으로 이어받아도 읽히게, 면이 밝으면 짙은 글자를, 어두우면 흰 글자를 고른다. */
const readable = (face: string) => `oklch(from ${face} clamp(0.234, (0.6 - l) * 999, 0.986) min(c, 0.04 - 0.037 * clamp(0, (0.6 - l) * 999, 1)) h)`;

/** 한 모드의 잉크. `surface`는 옅은 판이 놓일 바탕이다. */
function inks(mode: Mode, blue: string, surface: string) {
  const isLight = mode === "light";
  const pink = channels(PINK[mode]).map((value) => value.toFixed(3));
  const mixed = ["r", "g", "b"].map((name, at) => (isLight ? `calc(${name} * ${pink[at]})` : `calc(${pink[at]} + ${name} * ${(1 - Number(pink[at])).toFixed(3)})`)).join(" ");
  const overlap = `color(from ${blue} srgb ${mixed})`;
  return {
    blue,
    pink: PINK[mode],
    over: overlap,
    pale: `color-mix(in srgb, ${PINK[mode]} ${isLight ? 30 : 42}%, ${surface})`,
    text: isLight ? `oklch(from ${overlap} min(l, 0.345) min(c, 0.115) h)` : `oklch(from ${blue} 0.946 min(c, 0.016) h)`,
    "on-blue": readable(blue),
    "on-over": readable(overlap),
    "on-pink": isLight ? "#2a2560" : "#ffffff",
    blend: isLight ? "multiply" : "screen",
    dye: `var(--riso-dye-${mode})`,
  };
}
const COLORS = ["blue", "pink", "over", "pale", "text", "on-blue", "on-over", "on-pink"] as const;

/** 토스트는 겹친 색의 면이라 상태의 색이 화면의 모드와 반대로 밝거나 어둡다. */
export const TONES = {
  light: { success: "#a8dcc0", danger: "#ffb3a8", warning: "#f4d38a", info: "#bcd6f5" },
  dark: { success: "#1d5a41", danger: "#9c2a26", warning: "#6b4a00", info: "#2a4f82" },
} as const;

/** 토스트, 툴팁, 보낸 말풍선의 면에 쓰는 파랑. 앱이 고른 강조색이 어중간하게 밝으면 겹친 면에서 밝은 글도 짙은 글도 잘 안 읽혀, 라이트는 어둡게 다크는 밝게 붙든다. */
const FACE_BLUE = { light: "oklch(from var(--color-primary) min(l, 0.56) c h)", dark: "oklch(from var(--color-primary) max(l, 0.72) c h)" };
/** 겹친 색의 면 안에서는 화면과 반대 모드의 잉크로 그린다. 파랑은 그 면에서 보이는 밝기로 옮긴다. */
const INSIDE_BLUE = { light: "oklch(from var(--color-primary) 0.759 calc(c * 0.65) h)", dark: "oklch(from var(--color-primary) 0.547 calc(c * 1.5) h)" };

function modeValues(mode: Mode): string {
  const other = mode === "light" ? "dark" : "light";
  const own = inks(mode, "var(--color-primary)", "var(--color-bg-surface)");
  const face = inks(mode, FACE_BLUE[mode], "var(--color-bg-surface)");
  return Object.entries({
    ...own,
    "face-blue": face.blue,
    face: face.over,
    ink: face["on-over"],
    ...Object.fromEntries(Object.entries(inks(other, INSIDE_BLUE[mode], face.over)).map(([name, value]) => [`in-${name}`, value])),
    ...Object.fromEntries(Object.entries(TONES[mode]).map(([name, value]) => [`tone-${name}`, value])),
    // 위험한 버튼의 빨강은 겹친 면 안에서도 화면의 모드를 따르므로, 점도 화면의 모드로 겹친다.
    "blend-outside": own.blend,
    line: "var(--color-border-subtle)",
    removed: mode === "light" ? "#a82f68" : "#f0a3c4",
    shade: `var(--riso-shade-${mode})`,
    mist: `var(--riso-mist-${mode})`,
    paper: `var(--riso-paper-${mode})`,
    ...Object.fromEntries(["shadow", "tag", "round"].flatMap((shape) => [1, 2, 3].map((step) => [`${shape}-${step}`, `var(--riso-${mode}-${shape}-${step})`]))),
  }).map(([name, value]) => `--riso-${name}: ${value};`).join(" ");
}

/** 모드가 정해지는 요소. 묻는 토스트는 컴포넌트가 늘 `dark`를 붙이지만 면은 화면의 모드를 따르므로 뺀다. */
const ROOTS = `:theme:where(:root, [data-theme], .light, .dark):where(:not(${ui("action-toast")}))`;

export const INK = `
:theme:where(:root, [data-theme]) {
  --riso-dots: ${svgUrl(DOTS)} 0 0 / 8px 8px; --riso-dots-small: ${svgUrl(DOTS)} 0 0 / 5px 5px;
${MODES.map((mode) => `  --riso-dye-${mode}: ${cut(PINK[mode])}; --riso-shade-${mode}: ${cut(SHADE[mode])}; --riso-mist-${mode}: ${cut(MIST[mode])}; --riso-paper-${mode}: ${cut(PAPER[mode][1])};`).join("\n")}
${Object.entries(SHADOWS).map(([name, image]) => `  --riso-${name}: ${svgUrl(image)};`).join("\n")}
}
${ROOTS} { --riso-pace: var(--motion-scale); ${modeValues("light")} }
${ROOTS}${IN_DARK} { ${modeValues("dark")} }
@media (prefers-reduced-motion: reduce) { ${ROOTS} { --riso-pace: 0; } }`;

/** 전환과 애니메이션으로 움직이는 값. 등록해야 사이 값을 그린다. 이름은 앱 전체에서 하나라 `riso-`를 붙인다. */
const register = (syntax: string, inherits: boolean, initial: string, names: readonly string[]) =>
  names.map((name) => `@property --riso-${name} { syntax: "<${syntax}>"; inherits: ${inherits}; initial-value: ${initial}; }`);
export const PROPERTIES = [
  // 자주 바뀌므로 안쪽으로 물려주지 않는다. 가상 요소는 `take`로 받는다.
  ...register("number", false, "0", ["near", "full", "dry", "grown", "left", "right", "level", "sheet", "drift", "down"]),
  ...register("length", false, "0px", ["lens", "from", "to", "from-late", "to-late", "gap"]),
  ...register("percentage", false, "0%", ["swing"]),
  ...register("length-percentage", false, "0px", ["reach"]),
  // 안쪽 요소나 브라우저가 그리는 슬라이더의 부품이 읽는다.
  ...register("number", true, "0", ["stars", "lag", "lag-end"]),
  ...register("length", true, "0px", ["shift"]),
  ...register("color", true, "#0000", ["face-blue", "face", "ink", ...COLORS.flatMap((name) => [name, `in-${name}`])]),
].join("\n");

/** 점 그림에 곱해도 문턱을 넘지 못해 아무것도 찍히지 않는 진하기. */
export const EMPTY = "0.22";

const LENS = "#000 var(--riso-lens)";
/** 커서 둘레의 점과, 누른 자리에서 번지는 점. 둘 가운데 진한 쪽을 쓴다. 번지는 점의 끝은 가장 먼 귀에 닿는다. */
const NEAR = `radial-gradient(circle at var(--pointer-x, 50%) var(--pointer-y, 50%), ${gray("var(--riso-near)")}, ${LENS})`;
const PRESSED = `radial-gradient(farthest-corner circle at var(--press-x, 50%) var(--press-y, 50%), ${gray("max(var(--riso-full), var(--riso-dry))")} calc(var(--riso-reach) - 34px), #000 var(--riso-reach))`;
const POINTER = "--pointer-x: inherit; --pointer-y: inherit;";
export const NEAR_DOTS = `background: var(--riso-dots), ${NEAR} #000; background-blend-mode: multiply, normal; filter: var(--riso-dye);`;
export const PRESS_DOTS = `background: var(--riso-dots), ${NEAR}, ${PRESSED} #000; background-blend-mode: multiply, lighten, normal; filter: var(--riso-dye);`;
/** 점을 그리지 못하는 브라우저에서는 커서를 올리면 옅게 물들고, 누른 자리에서 같은 색의 면이 번진다. */
const wash = (share: string) => `color-mix(in srgb, var(--riso-pink) calc(100% * ${share}), #0000)`;
const FADED = `max(0, (max(var(--riso-full), var(--riso-dry)) - ${EMPTY}) / ${1 - Number(EMPTY)})`;
export const NEAR_PLAIN = `${take("near", "lens")} ${POINTER} background: ${wash("var(--riso-near) * 0.4")};`;
export const PRESS_PLAIN = `${take("near", "lens", "full", "dry", "reach")} ${POINTER} background: linear-gradient(${wash("var(--riso-near) * 0.4")} 0 0), radial-gradient(farthest-corner circle at var(--press-x, 50%) var(--press-y, 50%), ${wash(FADED)} calc(var(--riso-reach) - 1px), #0000 var(--riso-reach));`;

/** 정한 진하기의 점으로 채운 면. */
export const dots = (level: string, dye: string) => `background: var(--riso-dots), linear-gradient(${gray(level)} 0 0) #000; background-blend-mode: multiply, normal; filter: var(--riso-${dye});`;
/** 고정된 상자 안에서 옮겨 다니는 동그라미. 판을 옮기면 사라진 뒤 가장자리 줄이 남는 브라우저가 있다. */
export const disc = (name: string, sign: "+" | "-", radius: number) => `background: radial-gradient(circle at calc(50% ${sign} var(--riso-shift)) 50%, var(--riso-${name}) ${radius - 0.5}px, #0000 ${radius + 0.5}px);`;
/** 양옆에서 와서 겹치는 두 판. */
export const MEETING = `background: ${ink("pink")} 100% 0 / calc(100% * var(--riso-left)) 100% no-repeat, ${ink("blue")} 0 0 / calc(100% * var(--riso-left)) 100% no-repeat; background-blend-mode: var(--riso-blend), normal;`;
