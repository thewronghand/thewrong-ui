import { LINE, PRIMARY, SURFACE, tint } from "./colors";
import { edge, flecks, ui, type Fleck } from "./drops";
import { alsoWatch, eased, PRESS, SPRING, TIMES } from "./motion";

/** 골라 옮겨 가는 것: 내비게이션, 트리, 목록, 단계, 쪽 번호, 달력. 고르는 순간 짧게 눌렸다가 퍼진다. */

const ROWS = ui("side-nav-item", "tree-view-item", "list-item");
/** 고르면 `--jelly-pop`이 0에서 1로 흐르는 것과, 고른 상태. */
const CHOICES = `:where(${ROWS}, ${ui("stepper-marker", "pagination-button", "picker-day-marker", "picker-month")})`;
const CHOSEN_ONE = `:where([data-ui="side-nav-item"][data-current], ${ui("tree-view-item", "list-item", "picker-day-marker", "picker-month")}[data-selected], [data-ui="stepper-marker"]:is([data-status="current"], [data-status="completed"]), [data-ui="pagination-button"][data-current])`;
const PRESSABLE = `:is([data-ui="side-nav-item"], [data-ui="tree-view-item"], [data-ui="list-item"][data-interactive]):not([data-disabled])`;
const PRESSED = `:is(${ui("side-nav-item", "tree-view-item")}:not([data-disabled]):active, [data-ui="list-item"]:has(> :is(a, button):active))`;
const TILES = `:is(${ui("pagination-button", "picker-navigation")}:enabled, [data-ui="picker-day"]:not([data-disabled]))`;
const DAY = `[data-ui="picker-day"]`;
const DAY_BAND = `[data-ui="picker-day-band"]`;
const MONTH = `[data-ui="picker-month"]`;
const MONTH_BAND = `[data-ui="picker-month-band"]`;
/** 달의 표시와 글자. 출렁이고 눌리는 동안 띠는 옆 칸과 이어진 채 가만히 있는다. */
const MONTH_FACE = `> :not(${MONTH_BAND})`;
const BANDS = `:is(${DAY_BAND}, ${MONTH_BAND})`;
const BAND = tint(PRIMARY, 34, SURFACE);

const WOBBLE = "scale: calc(1 + 0.4 * var(--jelly-soft) * var(--jelly-wobble)) calc(1 - var(--jelly-soft) * var(--jelly-wobble));";

const LANDINGS = ui("stepper-marker", "carousel-indicator");
const DAY_DROPS: Fleck[] = [
  [6, edge(-1, 4), 8, -13, 2.8],
  [12, edge(-1, 10), 14, -4, 1.8],
  [-8, edge(-1, 4), -9, -11, 2.2],
  [-10, edge(1, -4), -9, 9, 2, true],
  [8, edge(1, -4), 7, 12, 2.4, true],
];
/** 가운데에서 잰다. */
const STEP_DROPS: Fleck[] = [
  [8, -9, 9, -13, 2.9],
  [12, -2, 14, -4, 1.9],
  [-9, -8, -10, -11, 2.3],
  [-9, 9, -9, 10, 2, true],
  [9, 9, 8, 12, 2.4, true],
];
const DOT_DROPS: Fleck[] = [
  [4, -2, 7, -9, 2.6],
  [-5, -2, -7, -8, 1.9],
  [6, 2, 9, 6, 1.7, true],
  [-4, 2, -6, 8, 1.9, true],
];

export const CHOOSE = `
${CHOICES}:theme { --jelly-pop: 0; --jelly-soft: 0.13; --jelly-wobble: calc(sin(var(--jelly-pop) * 17) * pow(1 - var(--jelly-pop), 2)); ${WOBBLE} }
${CHOSEN_ONE}:theme { --jelly-pop: 1; }
/* 폭이 넓은 줄은 같은 비율로 늘리면 카드를 넘는다. */
${ROWS}:theme { scale: calc(1 + 0.008 * var(--jelly-wobble)) calc(1 - 0.12 * var(--jelly-wobble)); }
[data-ui="list"][data-divided]:theme > [data-ui="list-item"] { scale: 1; }
:is([data-ui="stepper-marker"], [data-ui="picker-day-marker"]):theme { --jelly-soft: 0.24; }
${MONTH}:theme { scale: none; }
${MONTH}:theme ${MONTH_FACE} { display: inline-block; ${WOBBLE} }

/* 지나온 길은 분홍으로 잇는다. */
${ui("stepper-connector")}[data-status="completed"]:theme { background: ${PRIMARY}; }

/* 기간은 띠와 양 끝이 한 덩어리가 되게 같은 높이로 잇고, 줄이 바뀌는 자리에서 둥글린다. */
${BANDS}:theme { background: ${BAND}; border-radius: 0; }
:is([role="gridcell"]:first-child ${BANDS}, ${MONTH_BAND}[data-start]):theme { border-start-start-radius: inherit; border-end-start-radius: inherit; }
:is([role="gridcell"]:last-child ${BANDS}, ${MONTH_BAND}[data-end]):theme { border-start-end-radius: inherit; border-end-end-radius: inherit; }
${DAY}[data-outside] > ${DAY_BAND}:theme { background: ${tint(PRIMARY, 16, SURFACE)}; }
@media (hover: hover) { ${DAY}[data-between]:not([data-disabled]):hover:theme > [data-ui="picker-day-marker"] { background: ${tint(PRIMARY, 60, SURFACE)}; } }
/* 달은 칸 사이가 떨어져 있어 그림자로 메운다. 출렁이는 옆 칸을 덮지 않게 모든 칸의 밑에 깐다. */
[data-ui="picker-grid"]:theme { isolation: isolate; }
${MONTH_BAND}:theme { z-index: -1; }
/* 앱이 칸을 직접 꾸며 칸이 칠하게 되어도 기간은 띠가 칠한다. */
${MONTH}[data-between]:theme { --picker-month-cell: transparent; }
[role="gridcell"]:not(:last-child) ${MONTH_BAND}:not([data-end]):theme { box-shadow: 8px 0 ${BAND}; }
[role="gridcell"]:not(:last-child) ${MONTH_BAND}:not([data-end]):dir(rtl):theme { box-shadow: -8px 0 ${BAND}; }
/* 고를 수 없는 달도 띠는 옆 칸과 같은 진하기로 잇고 표시와 글자만 흐린다. */
${MONTH}[data-disabled]:is([data-selected], [data-between]):theme { opacity: 1; }
${MONTH}[data-disabled]:is([data-selected], [data-between]):theme ${MONTH_FACE} { opacity: 0.4; }
${MONTH}[data-disabled][data-selected]:theme { --picker-month-inner: initial; background: ${BAND}; }`;

const LEAVE = "130ms cubic-bezier(0.5, 0, 0.9, 0.5) forwards";
export const CHOOSE_MOTION = `
${CHOICES}:theme { transition: --jelly-pop 0s, background-color 160ms, color 160ms; }
${CHOSEN_ONE}:theme { transition: --jelly-pop 760ms linear, background-color 160ms, color 160ms; }
${PRESSABLE}:theme { transform: scale(1); transition: --jelly-pop 0s, transform ${SPRING}, background-color 160ms, color 160ms; }
:is([data-ui="side-nav-item"][data-current], ${PRESSABLE}[data-selected]):theme { transition: --jelly-pop 760ms linear, transform ${SPRING}, background-color 160ms, color 160ms; }
/* 목록의 줄은 안쪽 버튼이 눌릴 때만 눌린다. 줄 끝에 둔 메뉴를 누를 때는 가만히 있는다. */
${PRESSED}:theme { transform: scale(0.99, 0.93); transition: --jelly-pop 0s, transform ${PRESS}; }
${TILES}:theme { transform: scale(1); transition: --jelly-pop 0s, transform ${SPRING}, background-color 160ms, color 160ms; }
[data-ui="pagination-button"][data-current]:theme { transition: --jelly-pop 760ms linear, transform ${SPRING}, background-color 160ms, color 160ms; }
${TILES}:active:theme { transform: scale(1.06, 0.86); transition: transform ${PRESS}; }
${MONTH}:not([data-disabled]):theme ${MONTH_FACE} { transform: scale(1); transition: transform ${SPRING}, background-color 160ms; }
${MONTH}:not([data-disabled]):active:theme ${MONTH_FACE} { transform: scale(1.06, 0.86); transition: transform ${PRESS}; }
${ui("side-nav-item", "tree-view-item")}:theme > svg:is([data-icon="chevron-right"], [data-icon="chevron-down"]) { transition: rotate ${SPRING}, transform ${SPRING}; }

/* 달력에서 날짜나 달을 고르면 그 칸의 모서리에서 조금 튄다. */
[data-ui="picker-day-marker"]:theme { --jelly-tall: 36px; }
[data-ui="picker-month-marker"]:theme { --jelly-tall: 40px; --jelly-spread: 1.6; }
${ui("picker-day-marker", "picker-month-marker")}:theme::after { --jelly-b: calc(${eased("var(--jelly-pop)")}); z-index: -1; ${flecks(DAY_DROPS, { travel: "var(--jelly-b)", x: "50%" })} }
/* 지금 점은 늘어나고 떠난 점은 줄어, 한 방울이 옮겨 가는 것처럼 보인다. */
[data-ui="carousel-indicator"]:theme { position: relative; transition: width ${SPRING}, background-color 160ms; }
/* 옮겨 간 단계와 지금이 된 점에서 조금 튄다. 되돌아갈 때도 튀도록 지나온 단계와 따로 센다. */
${LANDINGS}:theme::after { --jelly-tap: 0; --jelly-b: calc(${eased("var(--jelly-tap)")}); }
${LANDINGS}:is([data-status="current"], [data-current]):theme::after { --jelly-tap: 1; transition: --jelly-tap 700ms 60ms linear; }
[data-ui="stepper-marker"]:theme::after { z-index: -1; ${flecks(STEP_DROPS, { travel: "var(--jelly-b)", x: "50%" })} }
[data-ui="carousel-indicator"]:theme::after { --jelly-tint: ${LINE}; ${flecks(DOT_DROPS, { travel: "var(--jelly-b)", x: "50%" })} }

/* 찾아서 여는 목록도 메뉴처럼, 붙어 있는 쪽에서 자라 나온다. */
${ui("suggestion-panel")}:theme { transform-origin: 50% 0; animation: ${TIMES.popY}, ui-fade-in 90ms ease-out; }
${ui("search-box-panel", "picker-panel")}:theme { transform-origin: 50% 0; animation: ${TIMES.unfold}, ui-fade-in 90ms ease-out; animation-composition: add, replace; }
${ui("suggestion-panel", "search-box-panel", "picker-panel")}[data-side="top"]:theme { transform-origin: 50% 100%; }
${ui("search-box-panel", "picker-panel")}:is([data-side="left"], [data-side="right"]):theme { --jelly-beside: 1; }
${ui("search-box-panel", "picker-panel")}[data-side="right"]:theme { transform-origin: 0 50%; }
${ui("search-box-panel", "picker-panel")}[data-side="left"]:theme { transform-origin: 100% 50%; }
${ui("picker-panel")}[data-closing]:theme { animation: jelly-fold ${LEAVE}, ui-fade-out ${LEAVE}; }
${ui("command-palette")}:theme { transform-origin: 50% 0; ${alsoWatch(TIMES.popY, "ui-fade-in 90ms ease-out")} }
${ui("command-palette")}[data-closing]:theme { ${alsoWatch(`jelly-shrink ${LEAVE}`)} }`;
