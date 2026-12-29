import { ERROR, SURFACE, tint } from "./colors";
import { flecks, TINT, ui, type Fleck } from "./drops";
import { eased, SPRING, TIMES } from "./motion";

/** 쓰는 것: 입력칸, 인증 번호, 태그, 파일. 포커스하면 테두리 둘레로 옅은 분홍 띠가 부풀고, 새로 들어온 것은 부풀며 나타난다. */

const BOXES = `:is(${ui("input", "textarea", "autocomplete", "tag-input", "date-input", "time-input", "number-input", "search-box-field", "chat-composer")}:not([data-variant="line"]), [data-ui="segmented-code-input-cell"][data-variant="box"])`;
const FOCUSED = ":is(:focus-within, [data-active])";
const CELL = `[data-ui="segmented-code-input-cell"]`;
const TAG = `[data-ui="tag-input"]:theme [data-ui="chip"]`;
const FILE = `[data-ui="file-input"]`;
const FILE_ROW = `[data-ui="file-input-item"]`;

const FILE_DROPS: Fleck[] = [
  [0, -15, 9, -14, 3.4],
  [12, -13, 17, -8, 2.1],
  [-12, -15, -3, -18, 2.6],
  [2, 15, 5, 13, 2.8, true],
  [14, 14, 15, 9, 2, true],
];

export const FIELD = `
/* 띠의 굵기만 출렁여, 쓰고 있는 글자는 움직이지 않는다. */
${BOXES}:theme { --jelly-focus: 0; --jelly-glow: color-mix(in oklab, ${TINT} 48%, transparent); box-shadow: 0 0 0 calc(4px * var(--jelly-focus)) var(--jelly-glow); }
${BOXES}[data-invalid]:theme { --jelly-glow: ${tint(ERROR, 24)}; }
${BOXES}${FOCUSED}:theme { --jelly-focus: 1; }
/* 숫자 칸 안의 입력은 바깥 상자가 테두리와 바탕을 그린다. */
[data-ui="number-input"]:theme [data-ui="input"] { box-shadow: none; background: none; }
/* 테두리에 걸친 이름표가 카드 밖에서 표면색 조각으로 보이지 않게, 상자 안쪽 절반만 칠한다. */
[data-ui="search-box-field"]:theme > span, [data-ui="date-input-label"]:theme { background: linear-gradient(#0000 50%, ${SURFACE} 50%); }

${CELL}:theme { --jelly-pop: 0; --jelly-wobble: calc(sin(var(--jelly-pop) * 17) * pow(1 - var(--jelly-pop), 2)); scale: calc(1 - 0.16 * var(--jelly-wobble)) calc(1 + 0.12 * var(--jelly-wobble)); }
${CELL}:not(:empty):theme { --jelly-pop: 1; }`;

/** 상자가 그려지고 0.7초가 지난 뒤에 더해진 것만 움직인다. 처음부터 있던 것은 이미 끝난 움직임으로 시작한다. style()을 모르는 브라우저에서는 아무것도 움직이지 않는다. */
export function arriving(items: readonly [selector: string, animation: string][]) {
  return `${items.map(([selector, animation]) => `${selector} { animation: ${animation}; animation-delay: -700ms; }`).join("\n")}
@container style(--jelly-live: 1) {
${items.map(([selector]) => `${selector} { animation-delay: 0s; }`).join("\n")}
}`;
}
export const LIVE_ANIMATION = "jelly-live 1ms 700ms both";
export const LIVE = `animation: ${LIVE_ANIMATION};`;

export const FIELD_KEYFRAMES = "@keyframes jelly-live { from { --jelly-live: 0; } to { --jelly-live: 1; } }";

export const FIELD_MOTION = `
${BOXES}:theme { transition: --jelly-focus 160ms ease-out, border-color 160ms, background-color 160ms; }
${BOXES}${FOCUSED}:theme { transition: --jelly-focus ${SPRING}, border-color 160ms, background-color 160ms; }
${CELL}:theme { transition: --jelly-pop 0s, --jelly-focus 160ms ease-out, border-color 160ms; }
${CELL}:not(:empty):theme { transition: --jelly-pop 700ms linear, --jelly-focus 160ms ease-out, border-color 160ms; }

:is([data-ui="tag-input"]:theme, div:has(> ${FILE}:theme)) { ${LIVE} }
/* 파일을 끌어 오면 자리가 부풀고, 놓으면 새로 생긴 줄이 부풀며 끝에서 튄다. */
${FILE}:theme { transition: scale ${SPRING}, border-color 160ms, background-color 160ms; }
${FILE}[data-dragging]:theme { scale: 1.025 1.05; }
${FILE}:theme > svg { transition: translate ${SPRING}, scale ${SPRING}; }
${FILE}[data-dragging]:theme > svg { scale: 1.25; }
${FILE_ROW}:theme { position: relative; }
${FILE_ROW}:theme::after { --jelly-pop: 0; --jelly-b: calc(${eased("var(--jelly-pop)")}); ${flecks(FILE_DROPS, { travel: "var(--jelly-b)", x: "100% - 30px" })} }
${arriving([[TAG, TIMES.puff], [`${FILE_ROW}:theme`, TIMES.row], [`${FILE_ROW}:theme::after`, "jelly-pop 640ms linear"]])}`;
