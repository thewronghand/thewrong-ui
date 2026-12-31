import { FILLED, holes, t, ui } from "./grain";

/** 날짜와 달. 고른 칸은 체크박스처럼 점이 면이 되고, 넘기면 격자가 뭉개졌다가 또렷해진다. */

const MARKER = ui("picker-day-marker", "picker-month-marker");
const BAND = ui("picker-day-band", "picker-month-band");

export const DATE = `
${MARKER}:theme { --resol-tall: 36px; isolation: isolate; }
${MARKER}[data-selected]:theme { background: none; }
${MARKER}[data-selected]:theme::before { content: ""; position: absolute; z-index: -1; inset: 0; ${FILLED} animation: resol-fill ${t(300)} step-end; }
${BAND}:theme { background: var(--color-bg-muted); }
/* 고른 뒤에만 찬다. 이미 고른 기간으로 열거나 달을 넘길 때는 차 있는 채로 보인다. */
${ui("picker-grid")}[data-picked]:theme ${BAND} { animation: resol-band ${t(200)} step-end; }
${ui("picker-grid")}[data-turn]:theme { animation: resol-turn ${t(220)} step-end; }
/* 오늘과 이번 달은 밑줄이다. */
${ui("picker-month-marker")}[data-current]:not([data-selected]):theme { background: linear-gradient(var(--resol-line) 0 0) 50% calc(100% - 5px) / 24px 2px no-repeat; }
${ui("picker-day")}[data-current]:not([data-selected]):theme > :last-child { background: linear-gradient(var(--resol-line) 0 0) 50% calc(100% - 4px) / 14px 2px no-repeat; }`;

export const DATE_KEYFRAMES = `@keyframes resol-band { 0% { ${holes(9, 60)} } 25% { ${holes(9)} } 50% { ${holes(6)} } 75% { ${holes(4, 98)} } 99%, to { mask: none; } }`;
