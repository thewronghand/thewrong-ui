import { any, cells, image, TILE, ui } from "./motion";

/** 훑는 줄. 짚은 줄은 바로 칠하고 떠난 줄에서만 칸이 흩어진다. 커서보다 늦게 따라오는 것이 없다. */
const LISTED = `:is(${ui("select-option")}:where(:not([data-selected])), ${any("menu-item", "suggestion-option", "command-palette-item", "search-box-option")})`;
const ROWS = `:is(${any("accordion-trigger", "side-nav-item", "tree-view-item", "pagination-button", "number-input-button", "tabs-tab")}, ${any("list-item", "table-row")}:where([data-interactive]))`;
const DAYS = any("picker-day-marker", "picker-month-marker");
const PICKERS = `:is(${ui("picker-navigation")}, ${DAYS})`;
/** 가리킨 칸의 표시. */
const HOVERED_DAY = `${any("picker-day", "picker-month")}:not([data-disabled]):hover > ${DAYS}:theme`;
const POINTED = `:is(${any("select-option", "suggestion-option", "command-palette-item")}[data-active], ${ui("search-box-option")}[data-selected], ${ui("menu-item")}:is(:focus, [aria-expanded="true"]))`;
const HOVERED = `:is(${ROWS}, ${ui("picker-navigation")}):not(:disabled, [data-disabled], [aria-disabled="true"]):hover:theme, ${HOVERED_DAY}`;
const bothDays = `${DAYS}:theme::before, ${DAYS}:theme::after`;
const step = (value: string) => `0 calc(${cells(-32)} * round(${value} * 10, 1))`;

export const LIST = `
:is(${LISTED}, ${PICKERS}, ${ROWS}):theme { --dither-lit: 0; image-rendering: pixelated; background-repeat: repeat-x; background-size: ${TILE} auto; background-position: ${step("var(--dither-lit)")}; transition: none; }
:is(${LISTED}, ${PICKERS}, ${ROWS}):theme > * { image-rendering: auto; }
:is(${LISTED}, ${PICKERS}):theme { background-color: transparent; }
${any("list-item", "side-nav-item", "tree-view-item")}:not([data-selected], [data-current]):hover:theme { background-color: transparent; }
${POINTED}:theme { --dither-lit: 1; }
@media (hover: hover) { ${HOVERED} { --dither-lit: 1; } }

/* ── 날짜와 달 고르기: 고른 칸이 제자리에서 켜지고 꺼진다. ── */
${DAYS}:theme { --dither-lead: 0; --dither-fill: 0; isolation: isolate; }
${ui("picker-month")}[data-current]:not([data-between]) > ${DAYS}:theme { --dither-lead: 1; }
/* 띠 위의 달은 가리켜도 그대로다. */
${ui("picker-month")}[data-between] > ${DAYS}:theme { background-image: none; }
${ui("picker-month")}:theme { transition: none; }
${DAYS}[data-selected]:theme { --dither-fill: 1; }
${bothDays} { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; image-rendering: pixelated; background: var(--color-bg-muted); mask: ${image("still")} ${step("var(--dither-lead)")} / ${TILE} auto repeat-x; }
${DAYS}:theme::after { background: var(--color-primary); mask-position: ${step("var(--dither-fill)")}; }`;

const LEAVE = "--dither-lit 240ms cubic-bezier(0.1, 0.7, 0.4, 1), color 160ms";
const ENTER = "--dither-lit 0s, color 160ms";
const TURN = "--dither-lead 280ms linear, --dither-fill 280ms linear";
export const LIST_MOTION = `
:is(${LISTED}, ${PICKERS}, ${ROWS}):theme { transition: ${LEAVE}; }
${POINTED}:theme { transition: ${ENTER}; }
@media (hover: hover) { ${HOVERED} { transition: ${ENTER}; } }
${DAYS}:theme { transition: ${LEAVE}, ${TURN}; }
${HOVERED_DAY} { transition: ${ENTER}, ${TURN}; }
${ui("picker-month")}:theme { transition: color 160ms; }
/* 기간의 띠는 날마다 새로 그려지므로 나타날 때 켠다. */
${any("picker-day-band", "picker-month-band")}:theme { mask-size: ${TILE}; animation: dither-fade 320ms step-end; }`;
