import { createGround, GROUND_INSIDE, mix, type GroundToken } from "@/themes/ground";
import { IN_DARK } from "@/theme/scope";

import { ui } from "./grain";
import { FACES, HOMES, IMAGES, SENT, TOAST } from "./light";

/**
 * 글자색으로 채운 면(보낸 말풍선, 토스트, 툴팁) 안에 놓은 것이 읽히게 색 토큰을 그 면에서 다시 만든다. 그림과 점의 색은 `light.ts`가 면의 밝기에 맞춰 바꾼다.
 * 면과 글자의 색은 면 자신에서 정해 물려준다. 안쪽에서 `--color-bg-toast`를 다시 정하므로, 안쪽에서 읽으면 제 값을 가리키게 된다.
 */

const FACE = "var(--resol-face)", TEXT = "var(--resol-ink)";
const { toward, beyond, tokens } = createGround({ face: FACE, text: TEXT, away: "var(--resol-away)" });
const OWN: GroundToken[] = [
  [TEXT, "primary", "primary-indicator", "fg-toast", "fg-toast-hover"],
  [toward(80), "primary-hover", "primary-active", "fg-toast-muted"],
  [toward(55), "icon-disabled"],
  [FACE, "fg-on-primary", "bg-tooltip", "bg-toast"],
  [beyond(12), "bg-page"],
  [mix("var(--color-error)", 40, beyond(28)), "error-muted"],
];
const face = (where: string, color: string, text: string) => `${where}:theme { --resol-face: ${color}; --resol-ink: ${text}; }`;
const INSIDE = `
${tokens(OWN)}
  --slider-track-rest: var(--resol-track);`;
/**
 * 차트의 도움말은 문서의 끝에 그려져 면에서 다시 정한 색을 물려받지 못한다. 그래서 면 안의 차트는 화면의 색을 쓰는 판 위에 놓는다.
 * 차트에는 앱의 내용도 들어가므로, 면이 바꾼 것을 하나도 남기지 않고 되돌린다.
 */
const CHANGED = [...new Set(`${IMAGES}${INSIDE}`.match(/(?<![\w(-])--[\w-]+(?=:)/g))];
const kept = (name: string) => name.replace("--", "--resol-page-");

export const GROUND = `
${HOMES} { ${CHANGED.map((name) => `${kept(name)}: var(${name});`).join(" ")} }
${face(SENT, "var(--color-primary)", "var(--color-fg-on-primary)")}
${face(TOAST, "var(--color-bg-toast)", "var(--color-fg-toast)")}
${face(ui("tooltip"), "var(--color-bg-tooltip)", "var(--color-fg-tooltip)")}
${FACES}:theme { --resol-away: #000; }
${FACES}:theme${IN_DARK} { --resol-away: #fff; }
${FACES}:theme ${GROUND_INSIDE} {${INSIDE}
}
${FACES} ${ui("chart")}:theme { ${CHANGED.map((name) => `${name}: var(${kept(name)});`).join(" ")} padding: 10px; background: var(--color-bg-surface); color: var(--color-fg-muted); }
/* 글이 모두 한 색이라, 색만 바뀌던 것은 밑줄로 알린다. */
@media (hover: hover) { ${FACES} ${ui("breadcrumbs-item", "accordion-trigger")}:is(a, button):hover:theme { text-decoration: underline; text-underline-offset: 3px; } }`;
