import { FAINT, GROUND, image, INK, OUT, passing, solid, stripes, t, TAIL, ui } from "./parts";
import { FLOATING } from "./styles";

/** 적는 칸. 초점이 오면 밑줄을 따라 꼬리빛이 지나가며 굵은 줄을 남긴다. */

const N = "var(--akira-n)";
const FIELDS = `:is(${ui("input", "select")}:is([data-variant="box"], [data-variant="big"], [data-variant="hero"]), ${ui("textarea", "autocomplete", "tag-input", "date-input", "time-input", "number-input", "search-box-field", "chat-composer")})`;
/** 다른 칸이 감싼 안쪽의 입력. 선은 바깥이 그린다. */
const NESTED = `${ui("number-input", "date-input", "time-input", "tag-input", "autocomplete")} ${FIELDS}`;
/** 칸의 바탕. 읽기 전용이면 묽은 잉크가 깔리고, 오류의 빗금과 함께 보인다. */
const PAPER = "var(--akira-paper)";
const WRITING = `${FIELDS}:is(:focus-within, :focus, [data-open], [data-active])`;

export const FIELD = `
${FIELDS}:theme { --akira-n: 0; --akira-paper: ${GROUND}; image-rendering: pixelated; background: ${image("tail")} ${passing(N, TAIL)} 100% / ${TAIL} 6px no-repeat border-box, ${solid(N, TAIL, INK)} 0 100% / 100% 6px no-repeat border-box, ${PAPER}; }
${WRITING}:theme { --akira-n: 1; --tw-ring-shadow: 0 0 #0000; }
${WRITING}:not(${FLOATING}):theme { outline: 2px solid ${INK}; outline-offset: -1px; }
${FLOATING}:is(:focus-within, [data-open]):not([data-disabled]):theme > fieldset { border-width: 3px; }
/* 읽기만 하는 칸. */
${ui("input", "textarea", "autocomplete", "tag-input", "number-input", "date-input", "time-input")}:not([data-disabled]):has(input[readonly], textarea[readonly]):theme { --akira-paper: var(--color-bg-muted); }
${ui("input")}[data-variant="line"]:not([data-disabled]):has(input[readonly]):theme { background-color: var(--color-bg-muted); }
/* 이름표가 낀 칸의 선은 안쪽의 fieldset이 그려, 바탕이 선 밖으로 비어져 나오지 않게 자른다. */
${FLOATING}:theme { background-clip: padding-box; }
${ui("file-input")}:not([data-disabled]):is([data-dragging], :focus-within):theme { background-color: var(--color-bg-muted); }
@media (hover: hover) { ${ui("file-input")}:not([data-disabled]):hover:theme { background-color: var(--color-bg-muted); } }
${ui("file-input")}[data-dragging]:theme { border-style: solid; box-shadow: inset 0 0 0 4px ${INK}; }
${FIELDS}[data-invalid]:theme { background: ${stripes(4)} 0 100% / 100% 7px no-repeat border-box, ${PAPER}; }
${ui("segmented-code-input-cell", "file-input")}[data-invalid]:theme { image-rendering: pixelated; background: ${stripes(4)} 0 100% / 100% 7px no-repeat border-box, ${GROUND}; }
${ui("input", "select")}[data-variant="line"][data-invalid]:theme { image-rendering: pixelated; background-image: ${stripes(4)}; background-position: 0 100%; background-size: 100% 5px; background-repeat: no-repeat; background-origin: border-box; }
${FIELDS}[data-disabled]:not(${FLOATING}):theme { border: 2px dashed ${FAINT}; background: none; }
${FLOATING}[data-disabled]:theme { background: none; }
${NESTED}:theme { border: 0; outline: 0; background: none; }`;

export const FIELD_MOTION = `
${FIELDS}:theme { transition: --akira-n ${t(280)} ${OUT}; }
${WRITING}:theme { transition: --akira-n ${t(520)} ${OUT}; }`;
