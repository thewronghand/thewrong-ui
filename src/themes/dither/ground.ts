import { createGround, GROUND_INSIDE, GROUND_SCOPE, mix, type GroundToken } from "@/themes/ground";

import { any, ui } from "./motion";

/**
 * 색으로 채운 면. 보낸 말풍선, 토스트, 툴팁은 면과 글자가 화면의 모드와 반대로 밝거나 어두워, 안에 놓은 것이 화면의 색을 쓰면 묻힌다.
 * 그 안에서는 색 토큰을 면의 색과 글자의 색에서 다시 만든다. 이 테마를 이어받아 강조색을 바꿔도 함께 바뀐다.
 * 액션 토스트는 컴포넌트가 늘 다크로 그린다. 면이 다크의 다른 면보다 밝아 오류의 글자만 밝힌다.
 */
const SENT = `${ui("chat-bubble")}[data-side="sent"]`;
const FACES = `:is(${SENT}, ${any("tooltip", "info-tooltip-content", "toast")})`;

/** 고른 줄과 아바타의 옅은 강조색이 면의 색과 거의 같은 곳. */
const PALE_FACES = `:is(${ui("chat-bubble")}[data-side="received"], ${ui("alert")}[data-color="neutral"])`;

/** 면 위에 바로 놓인 것. 면 안의 다른 테마에 있는 것은 빼되, 그 안에 또 면이 있으면 넣는다. */
const onFace = (target: string) => `${FACES}:theme ${target}:where(:not(${FACES} ${GROUND_SCOPE} *), ${FACES} ${GROUND_SCOPE} ${FACES} *)`;

const BUTTONS = any("button", "icon-button");
/** 링크로 그린 버튼에는 `:enabled`가 걸리지 않는다. */
const ENABLED = ':not(:disabled, [aria-disabled="true"])';
/** 기다리는 버튼도 면에 맞춘 색을 쓴다. */
const LIT = ':not(:disabled, [aria-disabled="true"]:not([data-pending]))';
const SOFT = '[data-variant="secondary"][data-appearance="filled"]';
const SOLID = ':is([data-variant="primary"], [data-variant="danger"])[data-appearance="filled"]';

const FACE = "var(--dither-face)";
const INK = "var(--dither-ink)";
/** 글자가 옅어지지 않게 면을 글자의 반대쪽으로 민다. */
const AWAY = "var(--dither-away)";
const { toward, beyond, tokens } = createGround({ face: FACE, text: INK, away: AWAY });

const OWN: GroundToken[] = [
  [INK, "primary", "primary-indicator", "chart-1"],
  [FACE, "fg-on-primary"],
  [toward(90), "primary-hover"],
  [toward(82), "primary-active"],
  [beyond(28), "bg-page"],
  ["var(--color-error-subtle)", "error-muted"],
];

export const GROUND = `
${SENT}:theme { --dither-face: var(--color-primary); --dither-ink: var(--color-fg-on-primary); }
${any("tooltip", "info-tooltip-content")}:theme { --dither-face: var(--color-bg-tooltip); --dither-ink: var(--color-fg-tooltip); }
${ui("toast")}:theme { --dither-face: var(--color-bg-toast); --dither-ink: var(--color-fg-toast); }
${FACES}:theme { --dither-away: oklch(from ${INK} round(1 - l, 1) 0 0); }
${FACES}:theme ${GROUND_INSIDE} {
${tokens(OWN)}
  --slider-track-filled: ${INK}; --slider-track-rest: var(--color-bg-muted); --slider-thumb-background: ${INK}; --slider-thumb-border: ${INK};
}
${PALE_FACES}:theme { --dither-tint: var(--color-primary-subtle); --dither-warning: var(--color-warning-fg); }
${PALE_FACES}:theme ${GROUND_INSIDE} {
  --color-primary-subtle: light-dark(color-mix(in oklab, var(--color-primary) 14%, #fff), var(--dither-tint));
  --color-warning-fg: light-dark(var(--dither-warning), color-mix(in oklab, var(--dither-warning) 80%, #fff));
}
${ui("action-toast")}:theme ${GROUND_INSIDE} { --color-fg-danger: color-mix(in oklab, var(--color-error) 45%, #fff); --color-error-fg: var(--color-fg-danger); }
/* 옅은 무늬는 화면의 모드에 맞춘 색이라 이 면에서는 보이지 않는다. 올리고 누르는 것을 면의 색으로도 구분한다. */
${onFace(BUTTONS)} { --dither-blob: var(--dither-blob-soft); --dither-rest-light: var(--dither-rest-dark); --dither-lift-light: var(--dither-lift-dark); }
${onFace(`${BUTTONS}:not([data-appearance="link"], ${SOLID})${ENABLED}:active`)} { background-color: ${beyond(46)}; }
${onFace(`${BUTTONS}${SOFT}${LIT}`)} { background-color: var(--color-primary-subtle); }
${onFace(`${BUTTONS}${SOFT}${ENABLED}:hover`)} { background-color: ${beyond(52)}; }
${onFace(`${BUTTONS}${SOFT}${ENABLED}:active`)} { background-color: ${beyond(64)}; }
${onFace(`${BUTTONS}[data-variant="primary"][data-appearance="filled"]${ENABLED}:hover`)} { background-color: var(--color-primary-hover); color: ${mix(FACE, 60, AWAY)}; }
${onFace(`${BUTTONS}[data-variant="primary"][data-appearance="filled"]${ENABLED}:active`)} { background-color: var(--color-primary-hover); color: ${AWAY}; }
${onFace(`:enabled:not(:checked) ~ ${ui("switch")}`)} { background-color: ${toward(40)}; }
${onFace(`:enabled:not(:checked) ~ ${ui("switch-thumb")}`)} { background-color: ${INK}; }
@media (hover: hover) { ${onFace(`:is(${any("accordion-trigger", "side-nav-item", "pagination-button", "breadcrumbs-item")}, ${any("list-item", "card")}[data-interactive]):hover`)} { background-color: var(--color-bg-subtle); } }
${onFace(ui("rating-star-fill"))} { color: ${INK}; }`;
