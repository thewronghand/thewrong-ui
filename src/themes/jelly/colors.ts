/** 젤리의 색. 회색과 상태 색을 분홍 곁에서 튀지 않게 따뜻하고 옅게 둔다. */

export type Pair = [light: string, dark: string];

export const tint = (color: string, amount: number, base = "transparent") => `color-mix(in oklab, ${color} ${amount}%, ${base})`;
export const FG = "var(--color-fg-default)";
export const SURFACE = "var(--color-bg-surface)";
export const PRIMARY = "var(--color-primary)";
export const ERROR = "var(--color-error)";
/** 고른 항목의 바탕. 어두운 화면에서는 옅은 설명 글까지 4.5:1로 읽히도록 덜 섞는다. */
export const CHOSEN: Pair = [tint(PRIMARY, 48), tint(PRIMARY, 30)];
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

const INK = "var(--color-fg-on-primary)";
const PALE_BUTTON = ':is([data-ui="button"], [data-ui="icon-button"])[data-variant="secondary"][data-appearance="filled"]:not(:disabled, [aria-disabled="true"], [data-pending], [data-loading])';
const SENT = '[data-ui="chat-bubble"][data-side="sent"]:not([data-plain])';
const PINK_FACES = [
  '[data-ui="tooltip"]',
  '[data-ui="toast"]',
  SENT,
  '[data-ui="toggle-button"][data-pressed]:not(:disabled)',
  ':checked:enabled ~ [data-ui="segmented-control-option"]',
  ':is([data-ui="button"], [data-ui="icon-button"])[data-variant="primary"][data-appearance="filled"]:not(:disabled, [aria-disabled="true"], [data-pending], [data-loading])',
];
/**
 * 분홍 면은 어두운 화면에서도 밝다. 그 안에 놓은 단축키, 배지, 버튼이 어두운 화면의 밝은 글자를 쓰면 묻히므로,
 * 면 안에서는 밝은 화면의 회색과 분홍 위의 글자색을 쓴다.
 */
export const ON_PINK = `@media (forced-colors: none) {
:is(${PINK_FACES.join(", ")}):theme {
  ${Object.entries(NEUTRALS).map(([token, [light]]) => `${token}: ${light};`).join(" ")}
  ${["fg-default", "fg-muted", "fg-subtle", "neutral-fg", "primary-fg"].map((token) => `--color-${token}: ${INK};`).join(" ")}
}
/* 여기서 고치는 링은 면 안쪽에 있는 것의 링이다. */
:is([data-ui="toast"], ${SENT}):theme { --color-focus-primary: ${INK}; }
/* 옅은 분홍 버튼은 분홍 말풍선과 같은 색이 된다. */
${SENT}:theme ${PALE_BUTTON} { background-color: ${tint(INK, 10)}; }
@media (hover: hover) { ${SENT}:theme ${PALE_BUTTON}:hover { background-color: ${tint(INK, 18)}; } }
${SENT}:theme ${PALE_BUTTON}:active { background-color: ${tint(INK, 26)}; }
}`;
