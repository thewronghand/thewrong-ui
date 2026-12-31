import { createGround, GROUND_INSIDE, mix, type GroundToken } from "@/themes/ground";
import { IN_DARK } from "@/theme/scope";

import { CHART, SENT, TOAST, ui } from "./light";

/**
 * 색으로 채운 면(보낸 말풍선, 토스트, 툴팁) 안에 놓은 것이 읽히게 색 토큰을 그 면에서 다시 만든다. 그림은 `light.ts`가 면의 밝기에 맞춰 바꾼다.
 * 면과 글자의 색은 면 자신에서 정해 물려준다. 안쪽에서 `--color-bg-toast`를 다시 정하므로, 안쪽에서 읽으면 제 값을 가리키게 된다.
 */

const FACE = "var(--synth-face)";
const TEXT = "var(--synth-ink)";
const { toward, beyond, tokens } = createGround({ face: FACE, text: TEXT, away: "var(--synth-away)" });
const OWN: GroundToken[] = [
  [TEXT, "primary", "primary-indicator", "fg-toast", "fg-toast-hover"],
  [toward(80), "primary-hover", "primary-active", "fg-toast-muted"],
  [FACE, "fg-on-primary", "bg-tooltip", "bg-toast"],
  [beyond(12), "bg-page"],
  [mix("var(--color-error)", 40, beyond(28)), "error-muted"],
];
const face = (where: string, color: string, text: string, away: string) => `${where} { --synth-face: ${color}; --synth-ink: ${text}; --synth-away: ${away}; }`;
/** 면의 밝기에 맞는 차트의 색. */
const chart = (where: string, face: keyof (typeof CHART)[number]) => `${where} ${GROUND_INSIDE} { ${CHART.map((colors, index) => `--color-chart-${index + 1}: ${colors[face]};`).join(" ")} }`;
const FACES = `:is(${SENT}, ${TOAST}, ${ui("tooltip")})`;

export const GROUND = `
${face(`${SENT}:theme`, "#ff7a59", "#1d0b38", "#fff")}
${face(`${TOAST}:theme`, "var(--color-bg-toast)", "var(--color-fg-toast)", "#000")}
${face(`${ui("tooltip")}:theme`, "var(--color-bg-tooltip)", "var(--color-fg-tooltip)", "#000")}
${ui("tooltip")}:theme${IN_DARK} { --synth-away: #fff; }
${FACES}:theme ${GROUND_INSIDE} {
${tokens(OWN)}
  --slider-track-rest: var(--color-bg-muted);
  --synth-star: ${TEXT};
}
${chart(`:is(${TOAST}, ${ui("tooltip")}):theme`, "dark")}
${chart(`${ui("tooltip")}:theme${IN_DARK}`, "light")}
${chart(`${SENT}:theme`, "sent")}
/* 글이 모두 한 색이라, 색만 바뀌던 것은 밑줄로 알린다. */
@media (hover: hover) { ${FACES} ${ui("breadcrumbs-item", "accordion-trigger")}:is(a, button):hover:theme { text-decoration: underline; text-underline-offset: 3px; } }`;
