import { ERROR, SURFACE, tint } from "./colors";
import { flecks, TINT, ui, type Fleck } from "./drops";
import { eased, SPRING, TIMES } from "./motion";

/** 쓰는 것: 입력칸, 인증 번호, 태그, 파일. 포커스하면 테두리 둘레로 옅은 분홍 띠가 부풀고, 새로 들어온 것은 부풀며 나타난다. */

const BOXES = `:is(${ui("input", "textarea", "autocomplete", "tag-input", "date-input", "time-input", "number-input", "search-box-field", "chat-composer")}:not([data-variant="line"]), [data-ui="segmented-code-input-cell"][data-variant="box"])`;
const FOCUSED = ":is(:focus-within, [data-active])";
const CELL = `[data-ui="segmented-code-input-cell"]`;
const TAG = `[data-ui="chip"]`;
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
/* 테두리에 걸친 이름표가 카드 밖에서 표면색 조각으로 보이지 않게, 테두리부터 안쪽만 칠한다. 이름표는 테두리보다 7px 위에서 시작한다. */
[data-ui="search-box-field"]:theme > span, [data-ui="date-input-label"]:theme { background: linear-gradient(#0000 7px, ${SURFACE} 0); }

${CELL}:theme { --jelly-pop: 0; --jelly-wobble: calc(sin(var(--jelly-pop) * 17) * pow(1 - var(--jelly-pop), 2)); scale: calc(1 - 0.16 * var(--jelly-wobble)) calc(1 + 0.12 * var(--jelly-wobble)); }
${CELL}:not(:empty):theme { --jelly-pop: 1; }`;

export const FIELD_MOTION = `
${BOXES}:theme { transition: --jelly-focus 160ms ease-out, border-color 160ms, background-color 160ms; }
${BOXES}${FOCUSED}:theme { transition: --jelly-focus ${SPRING}, border-color 160ms, background-color 160ms; }
${CELL}:theme { transition: --jelly-pop 0s, --jelly-focus 160ms ease-out, border-color 160ms; }
${CELL}:not(:empty):theme { transition: --jelly-pop 700ms linear, --jelly-focus 160ms ease-out, border-color 160ms; }

/* 파일을 끌어 오면 자리가 부풀고, 놓으면 새로 생긴 줄이 부풀며 끝에서 튄다. */
${FILE}:theme { transition: scale ${SPRING}, border-color 160ms, background-color 160ms; }
${FILE}[data-dragging]:theme { scale: 1.025 1.05; }
${FILE}:theme > svg { transition: translate ${SPRING}, scale ${SPRING}; }
${FILE}[data-dragging]:theme > svg { scale: 1.25; }
${FILE_ROW}:theme { position: relative; }
${FILE_ROW}:theme::after { --jelly-pop: 0; --jelly-b: calc(${eased("var(--jelly-pop)")}); ${flecks(FILE_DROPS, { travel: "var(--jelly-b)", x: "100% - 30px" })} }
/* 새로 들어온 것은 컴포넌트가 \`new\`로 알린다. */
${TAG}[data-new]:theme { animation: ${TIMES.puff}; }
${FILE_ROW}[data-new]:theme { animation: ${TIMES.row}; }
${FILE_ROW}[data-new]:theme::after { animation: jelly-pop 640ms linear; }`;
