import { FAINT, FILLING, GROUND, image, INK, ON, OUT, ROW, shine, SHINE_EASE, stripes, t, TAIL, ui } from "./parts";

/** 고르는 것과 값을 끄는 것. */

const CHECKS = ui("checkbox", "checkbox-group-box", "table-checkbox");
const SWITCH = ui("switch");
const DOT = ui("radio-dot");
const GLIDE = ui("segmented-control", "tabs-list");
const CELLS = ui("tabs-tab", "segmented-control-option");
const RANGE = ui("range-slider");
const SLIDER = `${ui("slider")}:not(${RANGE} *)`;
/** 손잡이는 바로 가고 채움이 늦게 따라온다. */
const LATE = `${t(620)} cubic-bezier(.45, .05, .3, 1)`;

/** 손잡이의 폭이 14px이라, 가운데는 양 끝에서 7px 안쪽을 오간다. */
const at = (value: string) => `calc(${value} * (100% - 14px) + 7px)`;
const low = (one: string, other: string) => `min(var(--${one}), var(--${other}))`;
const high = (one: string, other: string) => `max(var(--${one}), var(--${other}))`;
/** 채움의 끝에서 시작하는 꼬리빛. 배경의 자리는 남는 폭의 비율이라 그림의 폭만큼 더한다. */
const trailing = (value: string) => `${image("tail")} calc(${value} * 100% + ${value} * (${TAIL} - 14px) + 7px) 0 / ${TAIL} ${ROW} repeat-y border-box`;
const leading = (value: string) => `${image("back")} calc(${value} * 100% + ${value} * (${TAIL} - 14px) + 7px - ${TAIL}) 0 / ${TAIL} ${ROW} repeat-y border-box`;
const TRACK = `box-sizing: border-box; border: 2px solid ${INK}; image-rendering: pixelated; background: linear-gradient(90deg, ${INK} ${at("var(--akira-near)")}, transparent 0 ${at("var(--akira-far)")}, ${GROUND} 0) border-box, ${trailing("var(--akira-near)")}, ${GROUND};`;
/** 오른쪽에서 왼쪽으로 쓰는 화면. */
const TRACK_RTL = `background: linear-gradient(90deg, ${GROUND} ${at("(1 - var(--akira-far))")}, transparent 0 ${at("(1 - var(--akira-near))")}, ${INK} 0) border-box, ${leading("(1 - var(--akira-near))")}, ${GROUND};`;
const TRACK_OFF = `box-sizing: border-box; border: 2px solid ${FAINT}; background: linear-gradient(90deg, ${FAINT} var(--slider-fill), ${GROUND} 0) border-box;`;
const RANGE_START = `calc(7px + (100% - 14px) * ${high("range-start", "akira-late-start")})`;
const RANGE_END = `calc(7px + (100% - 14px) * (1 - ${low("range-end", "akira-late-end")}))`;
/** 엔진마다 모르는 가상 요소가 섞이면 규칙이 통째로 버려져 따로 적는다. */
const tracks = (selector: string, rules: string) => ["-webkit-slider-runnable-track", "-moz-range-track"].map((part) => `${selector}::${part} { ${rules} }`).join("\n");

export const PICK = `
/* 검색 상자의 "정확히 일치"는 켬과 끔을 색으로만 알린다. 네모를 두르고 끄면 비운다. */
${ui("search-box")}:theme label > input[type="checkbox"] + span { box-shadow: 0 0 0 1.5px ${INK}; }
${ui("search-box")}:theme label > input[type="checkbox"]:not(:checked) + span > svg { visibility: hidden; }
/* 표의 열 프리셋은 고른 것을 옅은 면으로만 알린다. 나눠진 고르기처럼 잉크로 채운다. */
${ui("table-column-settings")} > [aria-pressed="true"]:theme > :first-child { background: ${INK}; }
${ui("table-column-settings")} > [aria-pressed="true"]:theme > :last-child { color: ${GROUND}; }
${ui("table-column-settings")} > :focus-visible:theme { outline: 2px solid ${INK}; outline-offset: 2px; }
${CHECKS}:theme { --akira-n: 0; image-rendering: pixelated; background: ${FILLING}, ${GROUND}; }
:is(${CHECKS}[data-indeterminate], :checked ~ ${CHECKS}):theme { --akira-n: 1; background-color: ${GROUND}; }
${ui("checkbox-group-box")}[data-invalid]:not([data-indeterminate], :checked ~ *):theme { background: ${stripes(3)}; }
${ui("radio-indicator")}:theme { overflow: clip; }
@media (hover: hover) { :enabled:hover ~ ${ui("radio")}:theme ${ui("radio-indicator")} { box-shadow: 0 0 0 2px ${INK}; } }
:disabled ~ ${ui("radio")}:theme ${ui("radio-indicator")} { border: 2px dashed ${FAINT}; }
:disabled ~ ${ui("radio")}:theme ${DOT}, :disabled:not(:checked) ~ ${ui("switch-thumb")}:theme { background-color: ${FAINT}; }
:disabled:checked ~ ${SWITCH}:theme { opacity: .6; }
:disabled ~ ${ui("checkbox-group-box")}:theme { opacity: .5; }
:not(:checked) ~ ${ui("radio")} ${DOT}:theme { opacity: 1; scale: 0; translate: -9px 0; }
${SWITCH}:theme { --akira-n: 0; image-rendering: pixelated; background: ${FILLING}, ${GROUND}; }
:checked ~ ${SWITCH}:theme { --akira-n: 1; background-color: ${GROUND}; }

/* 고른 칸은 바로 가고, 지나온 자리에 꼬리빛이 그 높이 그대로 남았다가 따라붙는다. */
${GLIDE}:theme { --akira-from: var(--glide-start, 0px); --akira-to: var(--glide-end, 0px); isolation: isolate; }
${GLIDE}:theme::before, ${GLIDE}:theme::after { content: ""; position: absolute; z-index: -1; opacity: var(--glide-on, 0); }
${GLIDE}:theme::before { --akira-before: max(0px, var(--glide-start) - var(--akira-from)); --akira-after: max(0px, var(--akira-to) - var(--glide-end)); left: 0; right: 0; image-rendering: pixelated;
  background: ${image("back")} calc(var(--glide-start) - var(--akira-before)) 0 / var(--akira-before) ${ROW} repeat-y, ${image("tail")} var(--glide-end) 0 / var(--akira-after) ${ROW} repeat-y; }
${GLIDE}:theme::after { left: var(--glide-start); width: calc(var(--glide-end) - var(--glide-start)); background: ${INK}; }
${ui("segmented-control")}:theme::before, ${ui("segmented-control")}:theme::after { top: 4px; bottom: 4px; }
${ui("tabs-list")}:theme::before, ${ui("tabs-list")}:theme::after { top: 0; bottom: 0; }
${ui("segmented-control-indicator")}:theme { opacity: 0; }
/* 끈 칸의 글은 옅고, 끈 채 고른 칸은 면을 비우고 점선만 남긴다. */
:disabled ~ ${ui("segmented-control-option")}:theme, :disabled:checked ~ ${ui("segmented-control-option")}:theme { color: ${FAINT}; }
${ui("segmented-control")}:has(:checked:disabled):theme::before { display: none; }
${ui("segmented-control")}:has(:checked:disabled):theme::after { box-sizing: border-box; border: 2px dashed ${FAINT}; background: none; }
${ui("segmented-control")}:not(:has(:enabled)):theme { border: 2px dashed ${FAINT}; }
${ui("list-item", "tree-view-item")}[data-selected][data-disabled]:theme { ${["icon-primary", "icon-secondary", "icon-tertiary", "fg-default", "fg-muted", "fg-subtle"].map((name) => `--color-${name}: ${FAINT};`).join(" ")} outline: 2px dashed ${FAINT}; outline-offset: -2px; background: none; }
${CELLS}:theme { --akira-h: 0; --track-pointer: 1; image-rendering: pixelated; background: ${shine("ink", "dim")}; transition: ${SHINE_EASE}; }
${ui("tabs-tab")}[data-selected]:theme { background-color: transparent; }
@media (hover: hover) { ${CELLS}${ON}:hover:not([data-selected], :has(:checked)):theme { --akira-h: 1; } }

${SLIDER}:not(:disabled):theme { --akira-lag: var(--slider-value); --akira-near: ${low("slider-value", "akira-lag")}; --akira-far: ${high("slider-value", "akira-lag")}; }
${tracks(`${SLIDER}:not(:disabled):theme`, TRACK)}
${tracks(`${SLIDER}:not(:disabled):theme:dir(rtl)`, TRACK_RTL)}
${SLIDER}:disabled:theme, ${RANGE}[data-disabled]:theme { --slider-mark: ${FAINT}; }
${tracks(`${SLIDER}:disabled:theme`, TRACK_OFF)}
${tracks(`${SLIDER}:disabled:theme:dir(rtl)`, TRACK_OFF.replace("90deg", "270deg"))}
${ui("slider")}:theme::-webkit-slider-thumb { margin-top: -10px; }
${RANGE}:theme { --akira-late-start: var(--range-start); --akira-late-end: var(--range-end); }
${RANGE}:theme::before { box-sizing: border-box; border: 2px solid ${INK}; image-rendering: pixelated;
  background: linear-gradient(90deg, ${GROUND} ${at(low("range-start", "akira-late-start"))}, transparent 0 ${at(high("range-end", "akira-late-end"))}, ${GROUND} 0) border-box,
    ${trailing(low("range-end", "akira-late-end"))}, ${leading(high("range-start", "akira-late-start"))}, ${GROUND}; }
${RANGE}:theme::after { left: ${RANGE_START}; right: ${RANGE_END}; }
${RANGE}:theme:dir(rtl)::before { scale: -1 1; }
${RANGE}:theme:dir(rtl)::after { left: ${RANGE_END}; right: ${RANGE_START}; }
${RANGE}[data-disabled]:theme::before { border-color: ${FAINT}; background: ${GROUND}; }
${RANGE}[data-disabled]:theme::after { background: ${FAINT}; }
:is(${CHECKS}, ${SWITCH}):is(:disabled ~ *):theme { border: 2px dashed ${FAINT}; }`;

const MOVED = `--akira-from ${t(620)} ${OUT}, --akira-to ${t(620)} ${OUT}`;
export const PICK_MOTION = `
${CHECKS}:theme { transition: --akira-n ${t(260)} ${OUT}; }
${DOT}:theme { transition: scale ${t(200)} ${OUT}, translate ${t(260)} ${OUT}; }
${SWITCH}:theme { transition: --akira-n ${t(380)} ${OUT}; }
${ui("switch-thumb")}:theme { transition: translate ${t(200)} ${OUT}, transform ${t(200)} ${OUT}, background-color ${t(120)}; }
${GLIDE}[data-gliding]:theme { transition: ${MOVED}; }
${GLIDE}[data-gliding]:theme::after { transition: left ${t(110)} ${OUT}, width ${t(110)} ${OUT}; }
${ui("tabs-tab")}[data-selected]:theme { transition: color 0s; }
${SLIDER}:not(:disabled):theme { transition: --akira-lag ${LATE}; }
${RANGE}:theme { transition: --akira-late-start ${LATE}, --akira-late-end ${LATE}; }`;
