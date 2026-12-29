import { FACES } from "./float";
import { TONES, ui } from "./ink";

/**
 * 두 잉크가 겹친 면. 보낸 말풍선, 토스트, 툴팁은 면과 글자가 화면의 모드와 반대로 밝거나 어두워, 안에 놓은 것이 화면의 색을 쓰면 묻힌다.
 * 그 안에서는 반대 모드의 잉크(`--riso-in-*`)로 그리고, 색 토큰은 면과 글자의 색에서 다시 만든다. 묻는 토스트는 컴포넌트가 늘 다크로 그리지만 면은 화면의 모드를 따른다.
 */

/** 면 안에 놓은 다른 테마나 모드. 제 바탕을 깔고 있으므로 면의 색을 쓰지 않는다. */
const SCOPE = ':is([data-ui="theme-scope"], [data-theme], .light, .dark)';
const INSIDE = `> :where(:not(${SCOPE}))`;

const FACE = "var(--riso-face)";
const TEXT = "var(--riso-ink)";
/** 글자가 옅어지지 않게 면을 글자의 반대쪽으로 민다. */
const AWAY = "var(--riso-away)";
const mix = (color: string, share: number, base: string) => `color-mix(in oklab, ${color} ${share}%, ${base})`;
const toward = (share: number) => mix(TEXT, share, FACE);
const beyond = (share: number) => mix(AWAY, share, FACE);
const STATUSES = ["success", "warning", "error", "info"];

const tokens: [value: string, ...names: string[]][] = [
  ["var(--riso-in-blue)", "primary", "primary-indicator", "chart-1"],
  [mix("var(--riso-in-blue)", 85, TEXT), "primary-hover"],
  [mix("var(--riso-in-blue)", 70, TEXT), "primary-active"],
  ["var(--riso-in-on-blue)", "fg-on-primary"],
  [FACE, "bg-tooltip", "bg-toast"],
  [TEXT, "primary-fg", "focus-primary", "focus-primary-soft", "focus-danger", "fg-default", "fg-accent", "fg-danger", "fg-danger-placeholder", "fg-muted", "fg-subtle", "neutral-fg", "icon-primary", "fg-toast", "fg-toast-hover"],
  [toward(76), "fg-toast-muted"],
  [toward(70), "fg-disabled", "icon-secondary"],
  [toward(50), "border-default", "border-primary", "primary-border"],
  [toward(30), "border-subtle", "border-faint", "neutral-border", "border-table-cell", "border-table-header"],
  [beyond(16), "bg-surface", "bg-table-row-plain", "bg-table-row-even", "bg-table-row-odd"],
  [beyond(12), "bg-page"],
  [beyond(28), "bg-subtle", "bg-faint", "neutral-subtle", "bg-table-header", "bg-table-row-hover"],
  [beyond(40), "bg-muted", "bg-disabled", "bg-radio-disabled-indicator", "primary-subtle", "bg-table-row-selected"],
];
const INKS = ["blue", "pink", "over", "pale", "text", "on-blue", "on-over", "on-pink", "blend", "dye"];

export const GROUND = `
${FACES}:theme { --riso-away: oklch(from ${TEXT} round(1 - l, 1) 0 0); }
${FACES}:theme ${INSIDE} {
${[
  ...tokens.flatMap(([value, ...names]) => names.map((name) => [name, value])),
  ...STATUSES.flatMap((status) => [[`${status}-subtle`, mix(`var(--color-${status})`, 24, beyond(28))], [`${status}-fg`, mix(`var(--color-${status})`, 10, TEXT)]]),
  ...Object.keys(TONES.light).map((tone) => [`toast-tone-${tone}`, `var(--riso-tone-${tone})`]),
].map(([name, value]) => `  --color-${name}: ${value};`).join("\n")}
  --color-error-surface: var(--color-error-subtle); --color-error-muted: ${mix("var(--color-error)", 40, beyond(28))};
  ${INKS.map((name) => `--riso-${name}: var(--riso-in-${name});`).join(" ")} --riso-line: ${toward(50)}; --riso-removed: ${TEXT}; --riso-on-error: var(--riso-in-on-blue);
}
/* 글이 모두 한 색이라, 이동 경로에 올린 것은 밑줄로 보인다. */
@media (hover: hover) { ${FACES} ${ui("breadcrumbs-item")}:is(a, button):hover:theme { text-decoration: underline; text-underline-offset: 3px; } }
${FACES} ${FACES}:theme { --riso-face-blue: var(--riso-in-blue); --riso-face: var(--riso-in-over); --riso-ink: var(--riso-in-on-over); }`;
