import { any, HOLD, t, ui } from "./ink";

/** 쓰는 칸. 누른 자리에서 보라 선이 번진다. */

/** 이름표가 테두리에 끼는 칸은 테두리를 안쪽의 fieldset이 그린다. */
const FIELD = `${any("input", "textarea", "select", "autocomplete", "number-input", "tag-input", "date-input", "time-input", "chat-composer", "search-box-field")}:not([data-floating-label])`;
const FLOATING = "[data-ui][data-floating-label]";
const WRITING = ':is(:focus-within, [aria-expanded="true"], :has([aria-expanded="true"]))';
const LINE = '[data-variant="line"]';
const INNER = `${ui("number-input")} ${ui("input")}`;
const CELL = ui("segmented-code-input-cell");

export const FIELD_RULES = `
${FIELD}:theme { ${HOLD} --track-pointer: 1; border: 1.5px solid var(--riso-blue); box-shadow: none; }
${FIELD}${LINE}:theme { border-width: 0 0 1.5px; }
${FIELD}[data-disabled]:theme { border-color: var(--color-border-subtle); }
${FIELD}:theme::after { content: ""; position: absolute; inset: -1.5px; z-index: 1; pointer-events: none; border: 2.5px solid var(--riso-over); clip-path: circle(0px at var(--press-x, 0px) var(--press-y, 50%)); transition: clip-path 0s ${t(200)}, opacity ${t(200)}; opacity: 0; }
${FIELD}${LINE}:theme::after { border-width: 0 0 3px; }
/* 테두리에 걸친 이름표는 번지는 선 위에 놓인다. */
${ui("search-box-field")}:theme > [aria-hidden], ${ui("date-input-label")}:theme { z-index: 2; }
${ui("number-input")}:theme::after { inset: 0; }
${FIELD}${WRITING}:theme { border-color: var(--riso-blue); outline: none; }
${FIELD}${WRITING}:theme::after { opacity: 1; clip-path: circle(1200px at var(--press-x, 0px) var(--press-y, 50%)); transition: clip-path ${t(700)} cubic-bezier(.3,.1,.7,.8); }
${FIELD}[data-invalid]:theme, ${FIELD}[data-invalid]:theme::after { border-color: var(--color-error); }
/* 감싸는 것이 없는 입력칸은 가상 요소를 그릴 수 없어, 선이 번지지 않고 바로 바뀐다. */
input${FIELD}:focus:theme { border-color: var(--riso-over); }
input${FIELD}${LINE}:focus:theme { box-shadow: inset 0 -1.5px 0 var(--riso-over); }
input${FIELD}[data-invalid]:focus:theme { border-color: var(--color-error); --riso-over: var(--color-error); }
${FLOATING}:not([data-disabled], [data-invalid]):theme > fieldset { border-color: var(--riso-blue); }
${FLOATING}${WRITING}:not([data-invalid]):theme > fieldset { border-color: var(--riso-over); }
${INNER}:theme { border: 0; }
${INNER}:theme::after { display: none; }
/* 번호 칸은 지금 칸에 보라 줄이 선다. */
${CELL}:theme { ${HOLD} border: 1.5px solid var(--riso-line); }
${CELL}${LINE}:theme { border-width: 0 0 1.5px; }
${CELL}:theme::after { content: ""; position: absolute; inset: auto -1.5px -1.5px; height: 4px; background: var(--riso-over); scale: 0 1; transition: scale ${t(260)} cubic-bezier(.3,1.4,.5,1); }
${CELL}[data-active]:theme { border-color: var(--riso-blue); box-shadow: none; }
${CELL}[data-active]:theme::after { scale: 1; }
${CELL}[data-invalid]:theme { border-color: var(--color-error); --riso-over: var(--color-error); }`;
