import { FILLED, t, ui } from "./grain";
import { TAIL } from "./images";

/** 고르는 것. 고른 칸은 굵은 점에서 한 면이 되고, 옮겨 가는 면과 줄은 지나온 자리가 점으로 늘어졌다가 따라붙는다. */

const CHECK = ui("checkbox", "checkbox-group-box", "table-checkbox");
/** 덜 고른 것도 표시가 있으므로 고른 것과 같게 칠한다. */
const CHECKED = `:is(input:checked + ${CHECK}, ${CHECK}[data-indeterminate])`;
const RADIO = ui("radio"), RING = ui("radio-indicator");
const SWITCH = ui("switch"), THUMB = ui("switch-thumb");
const SEGMENTS = ui("segmented-control"), OPTION = ui("segmented-control-option"), TABS = ui("tabs-list"), TAB = ui("tabs-tab");
const GLIDERS = ui("segmented-control", "tabs-list");
const LISTS = ui("menu", "select-list");
const PICKED = ui("select-option", "suggestion-option", "search-box-option");
const FILL = 'content: ""; position: absolute; z-index: -1; inset: 0; pointer-events: none;';

/** 몸의 두 끝(from, to)과, 같은 자리로 늦게 따라오는 끝(last-*). 폭이나 left를 움직이면 장면마다 배치를 다시 하므로 배경의 자리만 옮긴다. */
const PLACES = `--resol-from: var(--glide-start, 0px); --resol-to: var(--glide-end, 0px); --resol-last-from: var(--glide-start, 0px); --resol-last-to: var(--glide-end, 0px); --resol-a: min(var(--resol-from), var(--resol-last-from)); --resol-b: max(var(--resol-to), var(--resol-last-to));`;
const glide = (body: string, drag: string) => `transition: --resol-from ${body}, --resol-to ${body}, --resol-last-from ${drag}, --resol-last-to ${drag};`;
const images = (body: string, name: string) => [`linear-gradient(${body} 0 0)`, `var(--resol-${name}-left)`, `var(--resol-${name}-right)`].join(", ");
/** 꺼진 칸을 고른 채로 두면 그 자리의 면은 회색이다. */
const DULL = `background: linear-gradient(var(--color-border-default) 0 0) var(--resol-from) 0 / calc(var(--resol-to) - var(--resol-from)) 100% no-repeat;`;

export const PICK = `
/* ── 체크 ── 네 알이 잘아지며 한 면으로 이어진다. */
${CHECK}:theme { position: relative; isolation: isolate; overflow: clip; border: 1.5px solid var(--color-border-default); background: none; --resol-tall: 22px; }
${CHECKED}:theme { border-color: transparent; background: none; color: var(--resol-on); }
${CHECKED}:theme::before { ${FILL} inset: -1.5px; ${FILLED} animation: resol-fill ${t(400)} step-end; }
${CHECKED}:theme > * { color: var(--resol-on); animation: resol-tick ${t(400)} ease-out; }
${CHECK}[data-invalid]:theme { border-color: var(--color-border-danger); }
input:disabled + ${CHECK}:theme { border-color: var(--color-border-subtle); background: var(--color-bg-disabled); opacity: 1; }
input:disabled + ${CHECK}:theme::before { content: none; }
input:disabled + ${CHECK}:theme > * { color: var(--color-fg-disabled); animation: none; }

/* ── 라디오 ── 잔 알이 굵어지며 한 알로 뭉친다. */
${RADIO}:theme { border-color: transparent; background: none; padding-inline: 0; }
input:enabled:is(:hover, :checked) + ${RADIO}:theme { border-color: transparent; background: none !important; }
${RING}:theme { position: relative; border: 1.5px solid var(--color-border-default); border-radius: 50%; background: none; }
${ui("radio-dot")}:theme { display: none; }
${RING}:theme::before { content: ""; position: absolute; inset: 0; margin: auto; width: 12px; height: 12px; opacity: 0; --resol-tall: 12px; background: var(--resol-solid); mask: radial-gradient(circle closest-side, #000 88%, #0000 96%); }
@media (hover: hover) { input:enabled:hover + ${RADIO} ${RING}:theme, input:enabled + ${RADIO}:hover ${RING}:theme { border-color: var(--resol-line); } }
input:checked + ${RADIO} ${RING}:theme { border-color: var(--resol-line); }
input:checked + ${RADIO} ${RING}:theme::before { opacity: 1; animation: resol-seed ${t(420)} step-end; }
input:disabled + ${RADIO}:theme { border-color: transparent; background: none; }
input:disabled + ${RADIO} ${RING}:theme { border-color: var(--color-border-subtle); background: var(--color-bg-disabled); }
input:checked:disabled + ${RADIO} ${RING}:theme { border-color: var(--color-fg-disabled); }
input:disabled + ${RADIO} ${RING}:theme::before { background: var(--color-fg-disabled); animation: none; }

/* ── 스위치 ── */
${SWITCH}:theme { isolation: isolate; overflow: clip; background: var(--resol-off); --resol-tall: 24px; }
${SWITCH}:theme::before { ${FILL} ${FILLED} opacity: 0; transition: opacity ${t(110)}; }
input:checked ~ ${SWITCH}:theme::before { opacity: 1; animation: resol-fill ${t(220)} step-end; }
${THUMB}:theme { background: #fff; transition: translate ${t(240)} cubic-bezier(.3,1.2,.4,1), transform ${t(240)} cubic-bezier(.3,1.2,.4,1); }
input:checked ~ ${THUMB}:theme { background: var(--resol-on); }
input:disabled ~ ${SWITCH}:theme { background: var(--color-bg-disabled); box-shadow: inset 0 0 0 1.5px var(--color-border-subtle); opacity: 1; }
input:disabled ~ ${SWITCH}:theme::before { content: none; }
input:disabled ~ ${THUMB}:theme { background: var(--color-border-default); }
input:checked:disabled ~ ${THUMB}:theme { background: var(--color-fg-disabled); }

/* ── 하나 고르기와 탭 ── 꼬리의 점은 면의 높이와 줄의 굵기를 벗어나지 않는다. */
${SEGMENTS}:theme { border-color: transparent; background: var(--resol-well); }
${ui("segmented-control-indicator")}:theme { visibility: hidden; }
input:checked:enabled + ${OPTION}:theme { color: var(--resol-on); }
${GLIDERS}:theme::before { ${PLACES}
  content: ""; position: absolute; pointer-events: none; inset: 4px 0; opacity: var(--glide-on, 0);
  background-image: ${images("var(--resol-solid)", "tail")};
  background-position: calc(var(--resol-from) - .5px) 0, calc(var(--resol-from) - ${TAIL}px) 0, var(--resol-to) 0; background-size: calc(var(--resol-to) - var(--resol-from) + 1px) 100%, ${TAIL}px 100%, ${TAIL}px 100%; background-repeat: no-repeat;
  mask: linear-gradient(90deg, #0000 var(--resol-a), #000 calc(var(--resol-a) + min(20px, .6 * (var(--resol-from) - var(--resol-a)))), #000 calc(var(--resol-b) - min(20px, .6 * (var(--resol-b) - var(--resol-to)))), #0000 var(--resol-b)); }
${GLIDERS}[data-gliding]:theme::before { ${glide(`${t(260)} cubic-bezier(.3,.8,.3,1)`, `${t(430)} cubic-bezier(.55,0,.3,1)`)} }
${SEGMENTS}:has(input:checked:disabled):theme::before { ${DULL.replace("--color-border-default", "--color-bg-disabled")} }
${TABS}:theme { border-color: var(--color-border-default); }
${TABS}:theme::before { inset: auto 0 -1px; height: 3px; background-image: ${images("var(--resol-line)", "line")}; }
${TABS}:has([data-selected]:disabled):theme::before { ${DULL} }
${TAB}:theme { border-color: transparent; }
${TAB}[data-selected]:enabled:theme { color: var(--color-fg-default); font-weight: 650; }

/* ── 목록 ── 짚은 줄의 면이 옮겨 간다. */
${LISTS}:theme { isolation: isolate; }
${LISTS}:theme::before { ${PLACES}
  content: ""; position: absolute; z-index: -1; pointer-events: none; inset: 0 0 auto; height: max(100%, var(--glide-end, 0px)); opacity: var(--glide-on, 0);
  background: linear-gradient(var(--color-bg-muted) 0 0) 0 var(--resol-from) / 100% calc(var(--resol-to) - var(--resol-from)) no-repeat, var(--resol-faint) 0 0 / 27px 27px; mask: linear-gradient(#0000 var(--resol-a), #000 0 var(--resol-b), #0000 0); }
${LISTS}[data-gliding]:theme::before { ${glide(`${t(170)} cubic-bezier(.3,.8,.3,1)`, `${t(330)} cubic-bezier(.55,0,.3,1)`)} }
${ui("menu-item")}:theme, ${ui("select-option")}:theme { background: none; }
${ui("select-option")}:theme:focus-visible { outline: 1.5px solid var(--resol-line); outline-offset: -3px; }
${PICKED}[data-selected]:not([data-disabled]):theme { color: var(--color-fg-default); font-weight: 650; box-shadow: inset 3px 0 var(--resol-line); }
${PICKED}[data-selected]:dir(rtl):not([data-disabled]):theme { box-shadow: inset -3px 0 var(--resol-line); }`;

export const PICK_KEYFRAMES = `@keyframes resol-tick { 0%, 60% { opacity: 0; } }`;
