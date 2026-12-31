import { any, HOLD, ink, MEETING, NEAR_DOTS, NEAR_PLAIN, ON_DOTS, OVER, PLATE, t, ui } from "./ink";

/** 커서 둘레에 점이 돋는 줄과 작은 것, 오가는 것, 줄과 표. 누를 때 번지지는 않는다. */

const ROWS = `:is(${any("menu-item", "select-option", "accordion-trigger", "side-nav-item", "tree-view-item", "command-palette-item", "search-box-option", "suggestion-option")}, ${ui("list-item")}[data-interactive])`;
const BITS = `:is(${ui("chip")}[data-selectable], ${any("toggle-button", "tabs-tab", "segmented-control-option", "icon-button", "picker-day", "picker-month", "picker-navigation", "editable-text", "copyable-text", "pagination-button", "speed-dial-trigger", "speed-dial-action")})`;
const NEARBY = `:is(${ROWS}, ${BITS})`;
const ON = ':not(:disabled, [data-disabled], [aria-disabled="true"], [data-loading])';
/** 강조색이나 위험색으로 채운 작은 것. 점이 면의 색과 겹쳐 짙어지므로 글자색을 그대로 둔다. */
const DEEP = `:is(${ui("icon-button")}[data-appearance="filled"]:is([data-variant="primary"], [data-variant="danger"]), ${ui("speed-dial-trigger")})`;
/** 점 위에 글이 바로 놓이지 않는 것. 고른 것은 이미 두 잉크가 겹쳐 있다. */
const FREE = `:not([data-selected], [data-pressed], [data-current], input:checked + *, ${DEEP})`;

const LIT = `:is(${ROWS}${ON}, ${BITS}${ON}${FREE}):hover:theme`;

const NAV = any("side-nav-item", "tree-view-item");
const HERE = `:is(${ui("side-nav-item")}[data-current], ${ui("tree-view-item")}[data-selected])`;
const SET = any("picker-month-marker", "pagination-button", "carousel-indicator");
const CHOSEN = `:is(${ui("picker-month-marker")}[data-selected], ${any("pagination-button", "carousel-indicator")}[data-current])`;
const HANDLE = ui("split-pane-handle");
const split = (side: string, sign: string) => (side === "x" ? `calc(4px ${sign} var(--riso-shift)) 0 / 3px 100%` : `0 calc(4px ${sign} var(--riso-shift)) / 100% 3px`);
const lines = (side: string) => `background: ${ink("pink")} ${split(side, "+")} no-repeat, ${ink("blue")} ${split(side, "-")} no-repeat; background-blend-mode: var(--riso-blend), normal;`;
const METER = ui("level-meter-segment");

export const LIST = `
${NEARBY}:theme { ${HOLD} --riso-lens: 34px; --track-pointer: 1; transition: --riso-near ${t(240)} ease-out, color ${t(120)}, border-color ${t(160)}; }
${ROWS}:theme { --riso-lens: 84px; }
${NEARBY}:theme::after { ${PLATE} ${NEAR_PLAIN} visibility: hidden; transition: visibility 0s ${t(240)}; }
@media (hover: hover) {
  ${NEARBY}${ON}:hover:theme::after { visibility: visible; transition: none; }
  ${LIT} { --riso-near: 0.43; ${ON_DOTS} }
  ${DEEP}${ON}:hover:theme { --riso-near: 0.45; }
}
${DEEP}:theme::after { ${OVER} }
/* 위험한 버튼의 빨강은 겹친 면 안에서도 화면의 모드를 따른다. */
${ui("icon-button")}[data-variant="danger"]:theme { --riso-blend: var(--riso-blend-outside); }

/* 지금 자리에는 위아래에서 온 분홍과 파랑이 겹친 줄이 선다. */
${NAV}:theme { border-radius: 0; }
${NAV}:theme::before { ${PLATE} z-index: 1; right: auto; width: 4px; --riso-left: 0; background: ${ink("pink")} 0 0 / 100% calc(100% * var(--riso-left)) no-repeat, ${ink("blue")} 0 100% / 100% calc(100% * var(--riso-left)) no-repeat; background-blend-mode: var(--riso-blend), normal; transition: --riso-left ${t(160)} ease-in; }
${HERE}:theme { background: var(--riso-pale); color: var(--riso-text); }
${HERE}[data-disabled]:theme { background: var(--color-bg-disabled); color: var(--color-fg-disabled); }
${HERE}:theme::before { --riso-left: 1; transition: --riso-left ${t(420)} cubic-bezier(.2,.8,.3,1); }
/* 고른 달, 지금 쪽, 지금 장은 칩처럼 양옆에서 와서 겹친다. */
${SET}:theme { border-radius: 0; --riso-left: 0; ${MEETING} }
${CHOSEN}:theme { --riso-left: 1; transition: --riso-left ${t(380)} cubic-bezier(.2,.8,.3,1), width ${t(240)}; }
${ui("pagination-button")}[data-current]:theme { color: var(--riso-on-over); }
/* 칸의 점은 띠와 표시 위에 돋는다. */
${any("picker-month-band", "picker-month-marker")}:theme { z-index: -1; }
${ui("picker-month")}[data-selected]:theme { transition: none; }
/* 앱이 칸을 직접 꾸며 칸이 칠하게 되어도 고른 달과 가리킨 달은 표시의 망점이 칠한다. */
${ui("picker-month")}:not([data-between]):theme { --picker-month-cell: transparent; }
${ui("picker-month")}[data-between]:theme { color: var(--riso-text); }
${ui("carousel-indicator")}:not([data-current]):theme { background: var(--riso-line); }
/* 나누는 선은 잡으면 두 색으로 갈라진다. */
${HANDLE}:theme { background: var(--riso-line); --riso-shift: 0px; transition: --riso-shift ${t(240)} cubic-bezier(.3,1.5,.5,1); }
${HANDLE}[data-dragging]:theme { --riso-shift: 3px; }
${HANDLE}:theme::after { inset: 0 -5px; opacity: 0; ${lines("x")} }
${HANDLE}[data-orientation="vertical"]:theme::after { inset: -5px 0; ${lines("y")} }
${HANDLE}:is(:hover, :focus-visible, [data-dragging]):theme::after { opacity: 1; }

/* 고른 줄은 보라 글이다. */
${ui("list-item")}:theme { --color-bg-subtle: color-mix(in srgb, var(--riso-pale) 45%, transparent); --color-primary-subtle: var(--riso-pale); }
${ui("list-item")}[data-selected]:theme { --color-primary-fg: var(--riso-text); }
${ui("select-option")}[data-selected]:theme { color: var(--riso-text); font-weight: 700; }
/* 고정한 머리글과 열은 뒤의 줄을 가려야 하므로, 스크롤하는 칸의 바탕과 같은 색으로 채운다. */
${any("table-header", "table-header-cell")}:theme { background: var(--color-bg-page); }
/* 표의 테두리는 칸 사이에 하나로 합쳐져 고정한 칸을 따라오지 않으므로, 머리글 밑의 선은 칸 안에 그린다. */
${ui("table-header-cell")}:theme { border-bottom: 0; box-shadow: inset 0 -1.5px var(--riso-blue); color: var(--color-primary-fg); font-weight: 700; }
${ui("table")}:theme { --color-bg-table-row-odd: var(--color-bg-page); --color-bg-table-row-even: var(--color-bg-page); --color-bg-table-row-plain: var(--color-bg-page); --color-bg-table-row-hover: color-mix(in srgb, var(--riso-pale) 60%, var(--color-bg-page)); --color-bg-table-row-selected: var(--riso-pale); --color-bg-table-row-selected-hover: color-mix(in srgb, var(--riso-pink) 14%, var(--riso-pale)); }
/* 이 테마의 표는 줄무늬가 없지만, striped를 고른 표에는 깐다. */
${ui("table")}[data-variant="striped"]:theme { --color-bg-table-row-odd: color-mix(in srgb, var(--riso-pale) 35%, var(--color-bg-page)); }
${METER}:theme { border-radius: 0; background: var(--riso-line); opacity: 0.45; }
${METER}[data-lit]:theme { background: var(--riso-blue); opacity: 1; }
${METER}[data-lit][data-tone="warning"]:theme { background: var(--riso-over); }
${METER}[data-lit][data-tone="danger"]:theme { background: var(--riso-pink); }
${ui("avatar")}:theme { background: color-mix(in srgb, var(--riso-blue) 22%, var(--color-bg-surface)); color: var(--riso-text); }
${ui("alert")}:theme { border-width: 1.5px; background: none; }
${ui("accordion")}:theme { border-width: 1.5px 0; border-color: var(--riso-blue); border-radius: 0; background: none; }
${ui("accordion-trigger")}[data-expanded]:theme { color: var(--riso-text); font-weight: 700; }
${any("code-block", "code-diff", "transfer-list-pane")}:theme { border: 1.5px solid var(--riso-line); border-radius: 0; background: var(--color-bg-surface); }
${ui("code-block")}:theme { --color-bg-faint: var(--color-bg-surface); --color-primary-subtle: var(--riso-pale); }
/* 더한 줄은 파랑, 뺀 줄은 분홍이다. */
${ui("code-diff")}:theme { --color-success: var(--riso-blue); --color-error: var(--riso-pink); --color-success-fg: var(--color-primary-fg); --color-error-fg: var(--riso-removed); }
${ui("search-box")}:theme button { border-radius: 0; }`;

export const LIST_INK = `${NEARBY}:theme::after { ${NEAR_DOTS} }`;
/** 커서를 따라다니지 않고 온 줄에 고르게 찍힌다. 가운데에도 같은 크기로 찍히므로, 글과 아이콘이 묻히지 않게 점을 더 작게 한다. */
export const LIST_STILL = `${NEARBY}:theme { --track-pointer: 0; --riso-lens: 9999px; }
@media (hover: hover) { ${LIT} { --riso-near: 0.34; } ${DEEP}${ON}:hover:theme { --riso-near: 0.36; } }`;
