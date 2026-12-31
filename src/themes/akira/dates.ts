import { FILLING, GROUND, image, INK, NUB, OUT, passing, ROW, shine, SHINE_EASE, solid, t, ui, wiped } from "./parts";

/** 날짜, 달, 시각 고르기. 고른 칸은 꼬리빛을 앞세워 차고, 기간은 시작한 날부터 끝난 날까지 한 줄로 이어서 찬다. */

const N = "var(--akira-n)";
const CELLS = ui("picker-day", "picker-month");
const MARKERS = ui("picker-day-marker", "picker-month-marker");
const BANDS = ui("picker-day-band", "picker-month-band");
const EDGE = `${solid(N, NUB, INK)}`;

export const DATES = `
${MARKERS}:theme { --akira-n: 0; --akira-h: 0; image-rendering: pixelated; background: ${FILLING}, ${shine("ink", "dim")}; }
${MARKERS}[data-selected]:theme { --akira-n: 1; }
${CELLS}:theme { --track-pointer: 1; }
@media (hover: hover) { ${CELLS}:hover:not([data-selected], [data-disabled]):theme > ${MARKERS} { --akira-h: 1; } }
${CELLS}[data-current]:not([data-selected]):theme { text-decoration: underline 2px; text-underline-offset: 4px; }
/* 앞뒤 달의 날은 작게 적는다. 옅게 하면 기간의 띠 위에서 읽히지 않는다. */
${CELLS}[data-outside]:not([data-selected], [data-disabled]):theme { --color-fg-subtle: ${INK}; font-size: 11px; }
${BANDS}:theme { --akira-n: 1; image-rendering: pixelated;
  background: ${image("small")} ${passing(N, NUB)} 0 / ${NUB} ${ROW} repeat-y, ${EDGE} 0 0 / 100% 2px no-repeat, ${EDGE} 0 100% / 100% 2px no-repeat, ${solid(N, NUB, "var(--color-bg-muted)")}, ${GROUND}; }
/* 달의 칸은 서로 떨어져 있어 띠를 사이까지 넓혀 잇는다. */
${ui("picker-month-band")}:theme { inset-inline: -4px; }
${ui("picker-month-band")}[data-start]:theme { inset-inline-start: 50%; }
${ui("picker-month-band")}[data-end]:theme { inset-inline-end: 50%; }`;

export const DATES_MOTION = `
${MARKERS}:theme { transition: --akira-n ${t(300)} ${OUT}, ${SHINE_EASE}; }
${CELLS}:theme { transition: color 0s ${t(70)}; }
/* 기간을 고를 때만 차오른다. 달을 넘기거나 다시 열면 찬 채로 보인다. */
${ui("picker-grid")}[data-picked]:theme ${BANDS} { --akira-step: calc(min(70ms, 560ms / max(1, var(--band-count) - 1)) * var(--motion-scale)); animation: akira-fill calc(var(--akira-step) * 1.6) linear calc(var(--band-index) * var(--akira-step)) backwards; }
/* 달을 넘기면 주마다 다른 빠르기로, 넘긴 쪽에서 들어온다. */
${ui("picker-row")}:theme { ${wiped()} animation: akira-in ${t(300)} ${OUT}; }
${ui("picker-grid")}[data-turn="next"]:theme ${ui("picker-row")} { ${wiped("left")} }
${ui("picker-row")}:nth-child(2n):theme { animation-duration: ${t(480)}; }
${ui("picker-row")}:nth-child(3n):theme { animation-duration: ${t(390)}; }`;
export const DATES_KEYFRAMES = "@keyframes akira-fill { from { --akira-n: 0; } to { --akira-n: 1; } }";
