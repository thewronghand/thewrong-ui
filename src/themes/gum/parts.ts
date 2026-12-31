import { EDGE, INK, mix, ON_PRIMARY, PRIMARY, SURFACE } from "./colors";
import { LOOSE_CORNERS, SPREAD_DECK, time, transition, ui } from "./motion";

/** `components`가 고를 수 없는 부품: 스크롤바, 부모나 형제의 상태를 따르는 것, 이름표 없는 안쪽 요소. */

const LINE = `1px solid ${INK}`;
/** 링 대신 두르는 테두리. 그림자가 바뀌며 떠도 그대로 남는다. */
const OUTLINE = "--tw-ring-shadow: 0 0 #0000; --tw-ring-offset-shadow: 0 0 #0000; outline: 2px solid var(--color-focus-primary); outline-offset: 2px;";

export const PARTS = `
${ui("button", "icon-button", "toggle-button", "tabs-tab", "accordion-trigger", "pagination-button", "speed-dial-trigger", "chat-scroll-button")}:focus-visible:theme, [data-ui="chip"]:has(> button[aria-pressed]:focus-visible):theme, :focus-visible > [data-ui="speed-dial-action"]:theme { ${OUTLINE} }
[data-ui="chip"]:theme > button[aria-pressed]:focus-visible { box-shadow: none; }
[data-ui="accordion-trigger"]:focus-visible:theme { outline-offset: -3px; }

[data-ui="alert"]:theme, [data-ui="card"]:is([data-variant="filled"], [data-selected]):theme { --gum-ring: ${INK}; }

[data-ui="number-input"] [data-ui="input"]:theme { border-width: 0; background: none; outline: none; }
/* 링크인 메뉴 항목은 바깥 요소가 포커스를 받는다. */
[role="menuitem"]:focus-visible > [data-ui="menu-item"]:theme { border-color: ${EDGE}; background: ${PRIMARY}; color: ${ON_PRIMARY}; }
[role="menuitem"]:focus-visible > [data-ui="menu-item"]:theme * { color: inherit; }
[data-ui="code-block-line"][data-highlighted]:theme * { color: inherit; }
/* 통째로 끈 것까지 분홍이면 켜 있는 것과 같아 보인다. */
[data-ui="segmented-control"]:has(input:checked:disabled) > [data-ui="segmented-control-indicator"]:theme { border-color: var(--color-fg-disabled); background: var(--color-bg-disabled); }

[data-ui="list"][data-divided] > [data-ui="list-item"]:theme { border-width: 0 0 1px; border-color: ${INK}; border-radius: 0; }
[data-ui="list"][data-divided] > [data-ui="list-item"]:last-child:theme { border-bottom-width: 0; }
[data-ui="accordion-item"]:last-child:theme { border-bottom-width: 0; }

@media (hover: hover) { [data-ui="picker-day"]:not([data-disabled]):hover:theme > [data-ui="picker-day-marker"]:not([data-selected]) { border-color: ${INK}; background: ${SURFACE}; }
[data-ui="picker-month"]:not([data-disabled]):hover:theme > [data-ui="picker-month-marker"]:not([data-selected]) { border-color: ${INK}; } }
${ui("picker-day", "picker-month")}[data-current]:not([data-selected]):theme > ${ui("picker-day-marker", "picker-month-marker")} { border: 1px dashed ${INK}; }
/* 기간의 띠. 앞뒤 달은 흐린 글자가 읽히게 옅다. */
[data-ui="picker-day-band"]:theme { background: ${mix(PRIMARY, 32, SURFACE)}; }
[data-outside] > [data-ui="picker-day-band"]:theme { background: ${mix(PRIMARY, 18, SURFACE)}; }
[data-ui="picker-month"][data-between]:not([data-disabled]):theme { --color-bg-muted: ${mix(PRIMARY, 32, SURFACE)}; }
/* 고를 수 없는 달에는 선을 두르지 않는다. */
[data-ui="picker-month"][data-disabled]:theme > [data-ui="picker-month-marker"] { border-color: transparent; }

/* 컴포넌트는 1.5px 선에 맞춰 겹친다. 1px 선끼리는 1px만 겹쳐야 칸막이의 굵기가 같다. */
[data-ui="button-group"][data-attached][data-orientation="horizontal"]:theme > :not(:first-child) { margin-left: -1px; }
[data-ui="button-group"][data-attached][data-orientation="vertical"]:theme > :not(:first-child) { margin-top: -1px; }
/* 포커스의 테두리는 라벨 자리에서 끊기지 않으므로 라벨이 제 바탕으로 가린다. */
[data-ui][data-floating-label]:is(:focus-within, [data-open]):theme label { background: ${SURFACE}; }
[data-ui][data-floating-label]:not([data-invalid]):is(:focus-within, [data-open]):theme > fieldset { border-color: ${INK}; }
:is([data-ui="date-input-label"], [data-ui="search-box-field"] > [aria-hidden]):theme { z-index: 1; }
/* 가린 번호 칸은 눈 버튼의 자리로 48px만 비워 둔다. */
[data-ui="segmented-code-input"] > [data-ui="button"]:theme { width: 48px; }
/* 좁은 화면의 본문은 여백이 줄어든다. */
@media (max-width: 639px) { [data-ui="modal-header"]:theme { padding-inline: 16px; } }

/* 비활성이어도 선은 안쪽의 fieldset 하나만 그린다. */
${ui("input", "select")}[data-floating][data-disabled]:theme { border-color: transparent; }
${ui("input", "select")}[data-floating][data-disabled]:theme > fieldset { border-color: ${mix(INK, 55)}; }
/* 컴포넌트의 안쪽 선은 그림자가 아니라 링이라 boxShadow로 지워지지 않는다. */
input:disabled + [data-ui="switch"]:theme { --tw-ring-shadow: 0 0 #0000; }
/* 밑줄만 있는 칸은 오류여도 밑줄로만 알린다. */
${ui("input", "select")}[data-variant="line"][data-invalid]:theme { --tw-ring-shadow: 0 0 #0000; }
/* 컴포넌트가 표시를 강조색 위의 글자색으로 칠하고 칸을 흐리게 한다. */
input:disabled + [data-ui="table-checkbox"]:theme { opacity: 1; }
input:disabled + [data-ui="table-checkbox"]:theme > * { color: var(--color-fg-disabled); }
/* 카드를 덮은 제목이 포커스 링을 그린다. */
[data-ui="card"][data-padding="large"]:theme > * > [data-ui="card-header"] [data-ui="card-title"] > *::after { border-radius: ${LOOSE_CORNERS}; }

/* 고대비에서는 투명한 선이 드러나, 고르거나 가리키지 않은 것에도 상자가 생긴다. */
@media (forced-colors: active) {
${ui("picker-navigation", "pagination-button")}:theme, ${ui("picker-day", "picker-month")}:not([data-current]) > ${ui("picker-day-marker", "picker-month-marker")}:theme, [data-ui="list"]:not([data-divided]) > [data-ui="list-item"]:theme { border-width: 0; }
[data-ui="tabs-tab"]:theme { border-radius: 0; }
}
/* 고대비에서는 바탕과 그림자가 지워져 아무것도 남지 않으므로 기본 그림을 쓴다. */
@media (forced-colors: none) {
[data-ui="spinner"]:theme { --gum-fan: 5px; width: 20px; height: 20px; margin: 6px; border: 1px solid ${EDGE}; border-radius: 4px; ${SPREAD_DECK} animation: none; }
[data-ui="spinner"][data-size="large"]:theme { --gum-fan: 8px; width: 34px; height: 34px; margin: 9px; border-radius: 6px; }
[data-ui="spinner"][data-size="small"]:theme { --gum-fan: 3px; width: 11px; height: 11px; margin: 3px; border-radius: 2px; }
[data-ui="spinner"]:theme > * { display: none; }
@media (prefers-reduced-motion: no-preference) { [data-ui="spinner"]:theme { animation: gum-deck ${time(3300)} infinite; } }

/* 평소에는 선만 있고, 잡으러 가면 분홍이 된다. */
.ui-scrollbar:theme::-webkit-scrollbar-track:vertical { border-left: ${LINE}; }
.ui-scrollbar:theme::-webkit-scrollbar-track:horizontal { border-top: ${LINE}; }
.ui-scrollbar:theme::-webkit-scrollbar-thumb { border: ${LINE}; }
.ui-scrollbar:theme::-webkit-scrollbar-thumb:hover { border-color: ${EDGE}; }
.ui-scrollbar:theme::-webkit-scrollbar-corner { background: var(--scrollbar-track); }
}

@media (prefers-reduced-motion: no-preference) {
[data-ui="segmented-control-indicator"]:theme { ${transition(["transform", "width"], 180)} }
[data-ui="progress-bar"]:theme { ${transition(["width"], 300)} }
${ui("menu-item", "select-option", "suggestion-option", "tree-view-item", "side-nav-item", "command-palette-item", "picker-day-marker")}:theme { transition: none; }
}`;
