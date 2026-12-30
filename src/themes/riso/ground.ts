import { createGround, GROUND_INSIDE, mix, type GroundToken } from "@/themes/ground";

import { FACES } from "./float";
import { TONES, ui } from "./ink";

/**
 * 두 잉크가 겹친 면. 보낸 말풍선, 토스트, 툴팁은 면과 글자가 화면의 모드와 반대로 밝거나 어두워, 안에 놓은 것이 화면의 색을 쓰면 묻힌다.
 * 그 안에서는 반대 모드의 잉크(`--riso-in-*`)로 그리고, 색 토큰은 면과 글자의 색에서 다시 만든다. 묻는 토스트는 컴포넌트가 늘 다크로 그리지만 면은 화면의 모드를 따른다.
 */

const FACE = "var(--riso-face)";
const TEXT = "var(--riso-ink)";
/** 글자가 옅어지지 않게 면을 글자의 반대쪽으로 민다. */
const AWAY = "var(--riso-away)";
const { toward, beyond, tokens } = createGround({ face: FACE, text: TEXT, away: AWAY });

const OWN: GroundToken[] = [
  ["var(--riso-in-blue)", "primary", "primary-indicator", "chart-1"],
  [mix("var(--riso-in-blue)", 85, TEXT), "primary-hover"],
  [mix("var(--riso-in-blue)", 70, TEXT), "primary-active"],
  ["var(--riso-in-on-blue)", "fg-on-primary"],
  [FACE, "bg-tooltip", "bg-toast"],
  [TEXT, "fg-toast", "fg-toast-hover"],
  [toward(76), "fg-toast-muted"],
  [beyond(12), "bg-page"],
  [mix("var(--color-error)", 40, beyond(28)), "error-muted"],
  ...Object.keys(TONES.light).map((tone): GroundToken => [`var(--riso-tone-${tone})`, `toast-tone-${tone}`]),
];
const INKS = ["blue", "pink", "over", "pale", "text", "on-blue", "on-over", "on-pink", "blend", "dye"];

export const GROUND = `
${FACES}:theme { --riso-away: oklch(from ${TEXT} round(1 - l, 1) 0 0); }
${FACES}:theme ${GROUND_INSIDE} {
${tokens(OWN)}
  ${INKS.map((name) => `--riso-${name}: var(--riso-in-${name});`).join(" ")} --riso-line: ${toward(50)}; --riso-removed: ${TEXT};
}
/* 글이 모두 한 색이라, 이동 경로에 올린 것은 밑줄로 보인다. */
@media (hover: hover) { ${FACES} ${ui("breadcrumbs-item")}:is(a, button):hover:theme { text-decoration: underline; text-underline-offset: 3px; } }
${FACES} ${FACES}:theme { --riso-face-blue: var(--riso-in-blue); --riso-face: var(--riso-in-over); --riso-ink: var(--riso-in-on-over); }`;
