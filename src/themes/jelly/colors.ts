/** 젤리의 색. 회색과 상태 색을 분홍 곁에서 튀지 않게 따뜻하고 옅게 둔다. */

export type Pair = [light: string, dark: string];

export const tint = (color: string, amount: number, base = "transparent") => `color-mix(in oklab, ${color} ${amount}%, ${base})`;
/** 마우스를 올리면 한 단계, 누르면 두 단계 진해진다. 움직임을 줄인 화면에서는 이 색이 누른 것을 알리는 전부다. */
export const PINK: Record<"base" | "hover" | "active", Pair> = { base: ["#f3bcc6", "#e3a0ae"], hover: ["#eca4b2", "#eebac5"], active: ["#d4768c", "#cf8898"] };
/** 분홍 버튼 위의 글자. 분홍이 두 모드 모두 밝아 하나로 쓴다. */
export const INK = "#4b1c29";
export const FG = "var(--color-fg-default)";
export const SURFACE = "var(--color-bg-surface)";
export const PRIMARY = "var(--color-primary)";
export const ERROR = "var(--color-error)";
/** 고른 항목의 바탕. 어두운 화면에서는 옅은 설명 글까지 4.5:1로 읽히도록 덜 섞는다. */
export const CHOSEN: Pair = [tint(PRIMARY, 48), tint(PRIMARY, 30)];
/**
 * 테두리 없이 회색 면만으로 보이는 상자의 바탕. 카드, 패널처럼 바탕이 다른 면은 `--color-bg-muted`를 저마다 다시 정해 상자가 갈리게 한다.
 * 투명에 섞지 않는다. 어두운 화면에서도 밝은 분홍 버튼 위에 놓이면 밝은 글자가 묻힌다.
 */
export const GRAY = "var(--color-bg-muted)";
/**
 * 글을 담는 젤리(보낸 말풍선, 툴팁, 토스트). 안에 무엇이든 놓일 수 있으므로, 어두운 화면에서는 버튼과 달리 화면의 밝은 글자가 그대로 읽히는 짙은 분홍을 쓴다.
 * 밝은 화면의 면은 강조색인데, 짙은 강조색으로 이어받으면 화면의 어두운 글자가 묻히므로 `SPEECH_COLORS`가 분홍만큼 밝힌다.
 * 셋 다 툴팁의 바탕색과 글자색을 따른다. 안에서 쓰는 색은 다른 토큰에서 만들어, 이 테마를 이어받아 강조색을 바꾸면 함께 바뀐다. 어두운 화면의 면은 고정값이라 `--color-bg-tooltip`으로 바꾼다.
 */
export const SPEECH: Record<"face" | "text" | "error" | "errorText", Pair> = {
  face: ["var(--jelly-speech, var(--color-primary))", "#5c3440"],
  text: ["var(--jelly-speech-text, var(--color-fg-on-primary))", FG],
  error: [tint(ERROR, 56, "#fff"), "#5a2321"],
  errorText: ["#3d0f12", FG],
};
/** 토큰을 선언하는 요소마다 정한다. 원래의 분홍과 그 글자색은 바뀌지 않는다. */
export const SPEECH_COLORS = `:is(:root, [data-theme], .light, .dark):theme {
  --jelly-speech: oklch(from var(--color-primary) max(l, 0.847) min(c, 0.1) h);
  --jelly-speech-text: oklch(from var(--color-fg-on-primary) min(l, 0.302) c h);
  --jelly-speech-line: oklch(from var(--color-border-primary) min(l, 0.66) c h);
}`;
export const FACE = "var(--color-bg-tooltip)";
export const ON_FACE_TEXT = "var(--color-fg-tooltip)";
/** 짙어진 면 위의 옅은 글. */
export const SOFT_TEXT = { "--color-fg-muted": tint(FG, 84), "--color-fg-subtle": tint(FG, 84) };
const FILL_ON_FACE = tint("var(--color-primary-active)", 62, "var(--color-primary-hover)");
/**
 * 글을 담는 면 안의 색. 밝은 화면에서는 면이 강조색과 같은 분홍이라, 안에 놓인 것은 누른 버튼의 진한 분홍에 가깝게 칠해야 고른 것과 채운 것이 보인다. 링도 글자색으로 그린다.
 * 가리킨 색과 누른 색 사이에서만 고른다. 둘 다 버튼의 글자가 읽히도록 정해지므로, 이어받은 테마가 강조색을 바꿔도 읽힌다. 어두운 화면은 면이 따로라 바깥의 색이 그대로 보인다.
 */
export const ON_FACE: Record<`--color-${string}`, string | Pair> = {
  "--color-primary": [FILL_ON_FACE, "inherit"],
  "--color-primary-indicator": [FILL_ON_FACE, "inherit"],
  "--color-primary-fg": ["var(--color-fg-accent)", "inherit"],
  "--color-border-primary": ["var(--jelly-speech-line, var(--color-primary-active))", "inherit"],
  "--color-focus-primary": [ON_FACE_TEXT, "inherit"],
  ...SOFT_TEXT,
};
/** 다홍 면인 오류 토스트. 분홍은 어느 단계든 다홍과 밝기가 비슷해 오류의 글자색을 쓴다. */
export const ON_ERROR_FACE: Record<`--color-${string}`, string | Pair> = {
  "--color-primary": "var(--color-error-fg)",
  "--color-primary-indicator": "var(--color-error-fg)",
  "--color-primary-hover": tint("var(--color-error-fg)", 88, FG),
  "--color-primary-active": tint("var(--color-error-fg)", 76, FG),
  "--color-primary-fg": SPEECH.errorText,
  "--color-fg-accent": SPEECH.errorText,
  "--color-fg-on-primary": ["#fff", SPEECH.error[1]],
  "--color-focus-primary": SPEECH.errorText,
};

/** 바탕과 3:1을 넘는 분홍. 선이나 작은 점처럼 가는 것에 쓴다. */
export const LINE = "var(--color-border-primary)";

/** 바탕과 테두리의 회색. 중립색 하나에서 만들면 어두운 화면에서 초록 기가 도는 자리가 생긴다. */
const NEUTRALS: Record<string, Pair> = {
  "--color-bg-page": ["#faf7f6", "#181516"],
  "--color-bg-surface": ["#ffffff", "#231e20"],
  "--color-bg-subtle": ["#f4eeee", "#302a2c"],
  "--color-bg-faint": ["#fbf8f7", "#2a2426"],
  "--color-bg-muted": ["#ece5e5", "#3a3235"],
  "--color-bg-disabled": ["#ece6e6", "#332c2f"],
  "--color-bg-radio-disabled-indicator": ["#d8cfd0", "#5a5054"],
  "--color-border-default": ["#cfc4c6", "#5d5357"],
  "--color-border-subtle": ["#ebe4e4", "#3b3336"],
  "--color-border-faint": ["#f5f0f0", "#2e282a"],
  "--color-border-table-cell": ["#f3eded", "#332c2f"],
  "--color-border-table-header": ["#ebe4e4", "#3b3336"],
  "--color-neutral-subtle": ["#f3eded", "#342d30"],
  "--color-neutral-border": ["#ded5d6", "#4c4347"],
  "--color-icon-disabled": ["#d8cfd0", "#5a5054"],
};

/** 어두운 표의 행이 카드의 바닥보다 검으면 구멍처럼 보인다. 표면색에서 조금씩만 밝힌다. */
const TABLE: Record<string, Pair> = {
  "--color-bg-table-header": ["#f7f2f2", "#2e282a"],
  "--color-bg-table-row-plain": ["#ffffff", "#231e20"],
  "--color-bg-table-row-even": ["#ffffff", "#231e20"],
  "--color-bg-table-row-odd": ["#fbf8f8", "#2b2527"],
  "--color-bg-table-row-hover": ["#f6efef", "#352e31"],
  "--color-bg-table-row-selected": ["#fcecef", "#4a3037"],
  "--color-bg-table-row-selected-hover": ["#f9e0e5", "#553841"],
};

/** 면만으로 뜻이 보이도록 옅은 바탕을 조금 더 진하게 하고 테두리는 뺀다. */
const STATUS: Record<string, Pair> = {
  "--color-success-subtle": ["#e6f1e1", "#2c3a28"],
  "--color-success-fg": ["#3f6b2c", "#a9d396"],
  "--color-warning-subtle": ["#faecd0", "#42351d"],
  "--color-warning-fg": ["#7d4f05", "#efc474"],
  "--color-info-subtle": ["#e6eaf7", "#2d3247"],
  "--color-info-fg": ["#4c5e9f", "#b1bdec"],
  "--color-error-subtle": ["#fae3e1", "#462a2a"],
  "--color-error-surface": ["#fae3e1", "#462a2a"],
  "--color-error-fg": ["#a92c2b", "#f3aca6"],
};

/** 딸기, 블루베리, 망고, 포도, 말차, 코코아. 이웃한 색끼리 색을 구분하기 어려운 눈에도 갈린다. */
const CHART: Record<string, Pair> = {
  "--color-chart-1": ["#d0708e", "#eaa0b2"],
  "--color-chart-2": ["#5e6dab", "#7c90d2"],
  "--color-chart-3": ["#b67c14", "#f3d06b"],
  "--color-chart-4": ["#714687", "#9d72ad"],
  "--color-chart-5": ["#688550", "#90ae6c"],
  "--color-chart-6": ["#6b412f", "#976c56"],
};

export const COLORS: Record<string, Pair> = {
  ...NEUTRALS,
  ...TABLE,
  ...STATUS,
  ...CHART,
  /** 입력칸의 포커스 테두리와 위험 버튼의 링. 바탕과 3:1을 넘어야 자리가 보인다. */
  "--color-border-primary": ["#cc6d85", "#d98fa0"],
  "--color-primary-indicator": ["#cc6d85", "#d98fa0"],
  "--color-focus-danger": ["#c8433f", "#e48e86"],
};
