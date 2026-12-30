/** gum의 색. 종이색 바탕에 검은 선, 고른 것은 분홍이다. 장식에만 쓰는 노랑, 빨강, 청록은 강조색을 바꿔도 남는다. */

export type Pair = [light: string, dark: string];

export const PINK = "#ff90e8";
export const YELLOW = "#f1f333";
export const RED = "#dc341e";
export const TEAL = "#23a094";
export const ORANGE = "#ffc900";
export const BLUE = "#90a8ed";

export const mix = (color: string, amount: number, base = "transparent") => `color-mix(in srgb, ${color} ${amount}%, ${base})`;
export const FG = "var(--color-fg-default)";
export const SURFACE = "var(--color-bg-surface)";
export const PRIMARY = "var(--color-primary)";
export const ON_PRIMARY = "var(--color-fg-on-primary)";
/** 모든 선과 그림자의 색. */
export const INK = "var(--color-border-default)";
/** 색이 찬 면의 선. 어두운 화면에서도 검정이다. */
export const EDGE = "#000";
/** 넓은 칸을 두르거나 표의 줄을 가르는 옅은 선. */
export const HALF: Pair = [mix(INK, 50), mix(INK, 63)];

const NEUTRALS: Record<`--color-${string}`, Pair> = {
  "--color-bg-page": ["#f4f4f0", "#242423"],
  "--color-bg-surface": ["#ffffff", "#000000"],
  "--color-bg-subtle": ["#f4f4f0", "#242423"],
  "--color-bg-faint": ["#f6f6f5", "#363636"],
  "--color-bg-muted": ["#e6e6e0", "#383836"],
  "--color-bg-disabled": ["#e7e7e5", "#363636"],
  "--color-bg-handle": ["#d4d4d3", "#545454"],
  "--color-bg-radio-disabled-indicator": ["#d4d4d3", "#545454"],
  "--color-bg-table-header": ["#f4f4f0", "#242423"],
  "--color-bg-table-row-plain": ["#ffffff", "#181818"],
  "--color-bg-table-row-even": ["#ffffff", "#181818"],
  "--color-bg-table-row-odd": ["#fafaf8", "#070707"],
  "--color-bg-table-row-hover": ["#f4f4f0", "#242423"],
  "--color-border-default": ["#000000", "#757573"],
  "--color-border-subtle": ["#000000", "#757573"],
  "--color-border-faint": ["#f4f4f3", "#282828"],
  "--color-border-table-cell": ["#91918f", "#4a4a48"],
  "--color-border-table-header": ["#000000", "#757573"],
  "--color-border-table-row-dashed": ["#91918f", "#4a4a48"],
  "--color-fg-default": ["#000000", "#dddddd"],
  "--color-fg-muted": ["#5c5c57", "#a9a9a5"],
  "--color-fg-subtle": ["#66665f", "#9c9c97"],
  "--color-fg-disabled": ["#7c7c75", "#8c8c88"],
  "--color-icon-primary": ["#404040", "#d4d4d3"],
  "--color-icon-secondary": ["#71726f", "#a2a2a1"],
  "--color-icon-tertiary": ["#a2a2a1", "#d4d4d3"],
  "--color-icon-disabled": ["#d4d4d3", "#545454"],
  "--color-neutral-subtle": ["#f4f4f0", "#303030"],
  "--color-neutral-border": ["#d4d4d3", "#545454"],
  "--color-neutral-fg": ["#545454", "#d4d4d3"],
  "--color-neutral-fill": ["#71726f", "#545454"],
};

/** 상태의 옅은 면과 그 위의 글. 분홍 면 안에서 라이트의 값으로 되돌리려고 직접 적는다. */
const STATUS: Record<`--color-${string}`, Pair> = {
  "--color-success-subtle": ["#f0f7f6", "#001b19"],
  "--color-success-fg": ["#00766c", "#6fb9b0"],
  "--color-warning-subtle": ["#fbf5e7", "#1c1400"],
  "--color-warning-fg": ["#825900", "#c59300"],
  "--color-error-subtle": ["#fff2f0", "#270500"],
  "--color-error-surface": ["#fff2f0", "#270500"],
  "--color-error-fg": ["#c41700", "#ec7662"],
  "--color-fg-danger": ["#c41700", "#ec7662"],
  "--color-info-subtle": ["#f3f5fc", "#10152a"],
  "--color-info-fg": ["#405abf", "#90a8ed"],
};

/**
 * 차트의 색. 흰 바탕의 분홍과 노랑은 3:1이 안 되어, 밝은 화면에는 한 단계 짙은 색을 적고 `SERIES`가 도로 밝혀 검은 윤곽 안에 칠한다.
 * 강조색을 바꾸면 여섯 색이 모두 새로 정해지므로 칠하는 쪽에 색을 적지 않는다.
 */
const CHART: Record<`--color-${string}`, Pair> = {
  "--color-chart-1": ["#aa5899", PINK],
  "--color-chart-2": ["#000000", "#dddddd"],
  "--color-chart-3": ["#005b52", TEAL],
  "--color-chart-4": ["#ae8700", ORANGE],
  "--color-chart-5": ["#7f0000", RED],
  "--color-chart-6": ["#29418c", "#5b7fe6"],
};
export const SERIES: Pair = ["oklch(from var(--chart-series) calc(l + 0.22) calc(c * 1.25) h)", "var(--chart-series)"];

export const COLORS = {
  ...NEUTRALS,
  ...STATUS,
  ...CHART,
  "--color-fg-on-primary": "#000000",
  "--color-primary-fg": ["#000000", "#dddddd"],
  "--color-focus-primary": ["#000000", "#dddddd"],
  "--color-bg-table-row-selected": ["#ffdef8", "#4d2b46"],
  "--color-bg-table-row-selected-hover": ["#ffd3f6", "#66395d"],
  "--color-fg-on-success": "#000000",
  "--color-fg-on-warning": "#000000",
  "--color-fg-on-info": "#000000",
  "--color-bg-overlay": "#000000cc",
  "--color-bg-tooltip": ["#282828", "#404040"],
  "--color-fg-tooltip": "#ffffff",
  "--color-bg-toast": ["#ffffff", "#000000"],
  "--color-fg-toast": ["#000000", "#dddddd"],
  "--color-fg-toast-muted": ["#5c5c57", "#a9a9a5"],
  "--color-fg-toast-hover": ["#000000", "#ffffff"],
  "--color-toast-tone-success": TEAL,
  "--color-toast-tone-danger": RED,
  "--color-toast-tone-warning": ["#825900", ORANGE],
  "--color-toast-tone-info": ["#405abf", BLUE],
} satisfies Record<string, string | Pair>;

/** 안에 무엇이든 담는 분홍 면. 짙은 강조색으로 이어받으면 검은 글자가 묻히므로 분홍만큼 밝힌다. */
export const FACE = "var(--gum-face, var(--color-primary))";
/** 분홍 면이 된 것의 그림자. 면 안에서는 선이 검정으로 바뀌므로 바깥의 선 색을 따로 물려준다. */
export const SHADE = "var(--gum-shade)";
export const FACE_COLOR = `:is(:root, [data-theme], .light, .dark):theme { --gum-face: oklch(from var(--color-primary) max(l, 0.79) min(c, 0.18) h); --gum-shade: ${INK}; }`;
/** 분홍 위에서는 옅은 글과 상태의 글이 모자란다. */
const ON_FACE_TEXT = {
  ...Object.fromEntries(
    ["fg-default", "fg-muted", "fg-subtle", "fg-accent", "primary-fg", "icon-primary", "icon-secondary", "icon-tertiary", "neutral-fg", "focus-primary", "focus-primary-soft"].map((name) => [`--color-${name}`, "#000000"]),
  ),
  "--color-fg-disabled": "#4f4f4a",
  "--color-border-table-cell": "#00000080",
  // 입력칸의 포커스 테두리. 분홍 면에서는 분홍이 보이지 않는다.
  "--color-border-primary": "#000000",
  "--color-success-fg": "#00463f",
  "--color-warning-fg": "#5a3d00",
  "--color-error-fg": "#7a0e00",
  "--color-fg-danger": "#7a0e00",
  "--color-fg-danger-placeholder": "#7a0e00",
  "--color-border-danger": "#7a0e00",
  "--color-focus-danger": "#7a0e00",
  "--color-info-fg": "#223a8f",
  "--slider-track-rest": SURFACE,
};
const BOTH = Object.entries({ ...NEUTRALS, ...STATUS });
const pairs = (entries: [string, Pair][]) => Object.fromEntries(entries);
/** 분홍 면 안의 색. 두 모드의 분홍이 같으므로 어두운 화면에서도 안쪽은 통째로 라이트의 색을 쓴다. */
export const ON_FACE: Record<`--${string}`, string | Pair> = {
  ...pairs(BOTH.map(([name, [light]]) => [name, ["inherit", light]])),
  "--color-primary-subtle": ["inherit", mix(PRIMARY, 26, "#fff")],
  "--color-primary-border": ["inherit", PRIMARY],
  "--color-bg-table-row-selected": ["inherit", mix(PRIMARY, 30, "#fff")],
  "--color-bg-table-row-selected-hover": ["inherit", mix(PRIMARY, 40, "#fff")],
  ...ON_FACE_TEXT,
};
/** 툴팁처럼 밝은 화면에서도 검은 면 안의 색. */
export const ON_BLACK: Record<`--${string}`, Pair> = pairs(BOTH.map(([name, [, dark]]) => [name, [dark, "inherit"]]));
