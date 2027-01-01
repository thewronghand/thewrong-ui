import { createGround, GROUND_INSIDE, mix, type GroundToken } from "@/themes/ground";

import { ui } from "./grain";
import { FACES, HOMES, IMAGES, SENT, TOAST } from "./light";

/**
 * 글자색으로 채운 면(보낸 말풍선, 토스트, 툴팁) 안에 놓은 것이 읽히게 색 토큰을 그 면에서 다시 만든다. 그림과 점의 색은 `light.ts`가 면의 밝기에 맞춰 바꾼다.
 * 면과 글자의 색은 면 자신에서 정해 물려준다. 안쪽에서 `--color-bg-toast`를 다시 정하므로, 안쪽에서 읽으면 제 값을 가리키게 된다.
 */

const FACE = "var(--resol-face)", TEXT = "var(--resol-ink)";
/** `edge`보다 밝으면 1, 아니면 0. */
const over = (edge: number) => `clamp(0, (l - ${edge}) * 1000, 1)`;
/**
 * 안쪽의 면을 미는 색의 밝기. 앱이 바꾼 강조색처럼 중간 밝기의 면은 글자가 옅어지지 않게 글자의 반대쪽(검정이나 흰색)으로 민다.
 * 아주 밝거나 어두운 면은 그쪽으로 갈 자리가 없어 안쪽의 면이 묻히므로, 글자 쪽으로 조금 민다.
 */
const AWAY = `oklch(from ${FACE} calc(.65 - .65 * ${over(0.35)} + ${over(0.62)} - .5 * ${over(0.85)}) 0 0)`;
const { toward, beyond, tokens } = createGround({ face: FACE, text: TEXT, away: "var(--resol-away)" });
const OWN: GroundToken[] = [
  [TEXT, "primary", "primary-indicator", "fg-toast", "fg-toast-hover", "toast-tone-success", "toast-tone-danger", "toast-tone-warning", "toast-tone-info"],
  [toward(88), "primary-hover", "primary-active", "fg-toast-muted"],
  [toward(55), "icon-disabled"],
  [FACE, "fg-on-primary", "bg-tooltip", "bg-toast"],
  [beyond(12), "bg-page"],
  [mix("var(--color-error)", 40, beyond(28)), "error-muted"],
];
const face = (where: string, color: string, text: string) => `${where}:theme { --resol-face: ${color}; --resol-ink: ${text}; }`;
const INSIDE = `
${tokens(OWN)}
  --resol-solid: ${TEXT}; --resol-line: ${TEXT}; --resol-on: ${FACE}; --resol-quiet: ${beyond(40)}; --resol-track: ${beyond(40)}; --resol-well: ${beyond(14)}; --resol-locked: ${toward(14)};
  --slider-track-rest: var(--resol-track);`;
/**
 * 차트의 도움말은 문서의 끝에 그려져 면에서 다시 정한 색을 물려받지 못한다. 그래서 면 안의 차트는 화면의 색을 쓰는 판 위에 놓는다.
 * 차트에는 앱의 내용도 들어가므로, 면이 바꾼 것을 하나도 남기지 않고 되돌린다.
 */
const CHANGED = [...new Set(`${IMAGES}${INSIDE}`.match(/(?<![\w(-])--[\w-]+(?=:)/g))];
const kept = (name: string) => name.replace("--", "--resol-page-");

/** 옅은 회색 면(filled 카드, 받은 말풍선, 중립 알림). 안쪽의 회색이 면과 같은 색이라 묻히지 않게 그 면에서 다시 만든다. */
const SOFT = [
  [`${ui("card")}[data-variant="filled"]`, "var(--color-bg-subtle)"],
  [`${ui("chat-bubble")}[data-side="received"]`, "var(--color-bg-subtle)"],
  [`${ui("alert")}[data-color="neutral"]`, "var(--color-neutral-subtle)"],
] as const;
const deeper = (share: number) => mix("var(--color-fg-default)", share, "var(--resol-soft)");
const SOFT_INSIDE = `--color-bg-subtle: ${deeper(6)}; --color-neutral-subtle: ${deeper(6)}; --color-bg-muted: ${deeper(11)}; --color-bg-disabled: ${deeper(8)}; --color-primary-subtle: var(--color-bg-surface); --resol-quiet: ${deeper(11)}; --resol-track: ${deeper(11)}; --slider-track-rest: var(--resol-track);`;

export const GROUND = `
${SOFT.map(([where, color]) => `${where}:theme { --resol-soft: ${color}; }`).join("\n")}
:is(${SOFT.map(([where]) => where).join(", ")}):theme ${GROUND_INSIDE} { ${SOFT_INSIDE} }
${HOMES} { ${CHANGED.map((name) => `${kept(name)}: var(${name});`).join(" ")} }
${face(SENT, "var(--color-primary)", "var(--color-fg-on-primary)")}
${face(TOAST, "var(--color-bg-toast)", "var(--color-fg-toast)")}
${face(ui("tooltip"), "var(--color-bg-tooltip)", "var(--color-fg-tooltip)")}
${FACES}:theme { --resol-away: ${AWAY}; }
${FACES}:theme ${GROUND_INSIDE} {${INSIDE}
}
${FACES} ${ui("chart")}:theme { ${CHANGED.map((name) => `${name}: var(${kept(name)});`).join(" ")} padding: 10px; background: var(--color-bg-surface); color: var(--color-fg-muted); }
/* 글이 모두 한 색이라, 색만 바뀌던 것은 밑줄로 알린다. */
@media (hover: hover) { ${FACES} ${ui("breadcrumbs-item", "accordion-trigger", "tabs-tab")}:is(a, button):hover:theme { text-decoration: underline; text-underline-offset: 3px; } }`;
