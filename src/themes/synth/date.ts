import { blinds, CORAL, DISC, ON_SUN, OUT, RING, t, ui, VIOLET } from "./light";

/** 날짜와 달. 고르면 해가 뜨고, 기간은 두 줄의 네온 길이 처음부터 끝까지 이어 켜진다. 넘기면 주마다 차례로 살이 열린다. */

const ROW = ui("picker-row");
const MARKER = ui("picker-day-marker", "picker-month-marker");
const BAND = ui("picker-day-band", "picker-month-band");
/** 고른 뒤의 띠. 달을 넘기거나 창을 다시 열 때는 이미 켜져 있다. */
const PICKED = `${ui("picker-grid")}[data-picked]:theme`;
const MONTH_BAND = ui("picker-month-band");
const BACK = `${ui("picker-grid")}[data-turn="previous"] ${ROW}`;
const PER_CELL = `${t(460)} / max(1, var(--band-count) - 1)`;
const row = (way?: string) => `mask: var(--synth-moving) ${blinds({ way, count: 4, step: 9 })} no-clip;`;

export const DATE = `
${ROW}:theme { ${row()} animation: synth-open ${t(260)} linear calc(var(--synth-row, 0) * ${t(45)}) backwards; }
${BACK}:theme { ${row("to top")} }
${[1, 2, 3, 4, 5].map((index) => `${ROW}:nth-child(${index + 1}):theme { --synth-row: ${index}; }`).join("\n")}
${[0, 1, 2, 3, 4, 5].map((index) => `${BACK}:nth-last-child(${index + 1}):theme { --synth-row: ${index}; }`).join("\n")}
${ui("picker-day", "picker-month")}:theme { ${ON_SUN} }
${MARKER}[data-selected]:theme { overflow: hidden; background: none; animation: ${RING}; }
${MARKER}[data-selected]:theme::before { content: ""; position: absolute; z-index: -1; inset: 0; background: ${DISC}; animation: synth-rise ${t(420)} ${OUT} backwards; }
${MARKER}:theme { isolation: isolate; }
${BAND}:theme { --synth-line: color-mix(in srgb, ${CORAL} calc(100% * var(--band-index) / max(1, var(--band-count) - 1)), ${VIOLET}); border-radius: 0; background: linear-gradient(var(--synth-line) 2px, #0000 0 4px, var(--color-bg-muted) 0 calc(100% - 4px), #0000 0 calc(100% - 2px), var(--synth-line) 0); transform-origin: left; }
${PICKED} ${BAND} { animation: synth-band calc(${PER_CELL}) linear max(0s, (var(--band-index) - .5) * ${PER_CELL}) backwards; }
${PICKED} ${BAND}:is([data-start], [data-end]) { animation-duration: calc(${PER_CELL} / 2); }
${ui("picker-day-band")}:theme { top: 3px; bottom: 3px; }
${MONTH_BAND}:theme { inset-inline: -4px; }
${MONTH_BAND}[data-start]:theme { inset-inline-start: 50%; }
${MONTH_BAND}[data-end]:theme { inset-inline-end: 50%; }
${MONTH_BAND}:dir(rtl):theme { transform-origin: right; }
/* 오늘과 이번 달은 밑줄이다. */
${ui("picker-month-marker")}[data-current]:not([data-selected]):theme { background: linear-gradient(${CORAL} 0 0) 50% calc(100% - 5px) / 28px 1.5px no-repeat; }
${ui("picker-day")}[data-current]:not([data-selected]):theme > :last-child { background: linear-gradient(${CORAL} 0 0) 50% calc(100% - 4px) / 14px 1.5px no-repeat; }`;

export const DATE_KEYFRAMES = `@keyframes synth-band { from { scale: 0 1; } }`;
