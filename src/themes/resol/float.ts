import { t, TINT, ui } from "./grain";
import { alsoWatch } from "./scroll";

/** 떠서 열리는 것. 창이 펼쳐지는 동안 굵은 점이 글이 되고, 닫힐 때는 거꾸로 간다. 창에는 점을, 안쪽 내용에는 흐림을, `::after`에는 점의 색을 건다. */

/** 연 쪽에서 펼쳐진다. 나는 틀 대신 제 테두리가 틀이다. */
const FLOATS = ui("menu", "select-panel", "popover", "suggestion-panel", "picker-panel", "search-box-panel");
/** 이 둘은 안쪽의 것이 스크롤한다. 나머지는 스스로 스크롤해 바깥에서 잰다. */
const HOLDERS = ui("select-panel", "popover");
/** 가운데에서 펼쳐진다. */
const BIG = ui("modal", "toast");
const TOAST = ".ui-toast";
const PALETTE = ui("command-palette", "action-toast");
/** 가장자리에서 들어온다. 옮기는 일은 컴포넌트가 하고 해상도만 바꾼다. */
const SHEETS = ui("drawer", "bottom-sheet");
const OPEN = "cubic-bezier(.2,.7,.3,1)", SHUT = "cubic-bezier(.5,0,.8,.5)";
const UNROLL = [`resol-unroll ${t(140)} ${OPEN}`, `resol-near ${t(180)} step-end`];
const ROLL = [`resol-roll ${t(120)} ${SHUT} forwards`, `resol-coarse ${t(120)} step-end forwards`];
/** 한 창이 여닫히는 동안 창, 안쪽, 색에 함께 거는 것. 스크롤하는 것을 품은 칸은 그 자리를 재는 애니메이션까지 이어 적는다. */
const content = (where: string, animation: string) => `${where}:theme > * { animation: ${animation}; }
${where}:theme > :not(.ui-scrollbar):has(> .ui-scrollbar) { ${alsoWatch(animation)} }`;
const leaves = (where: string, ms: number) => `${content(`${where}[data-closing]`, `resol-coarse-soft ${t(ms)} step-end forwards`)}
${where}[data-closing]:theme::after { animation: resol-coarse-tint ${t(ms)} step-end forwards; }`;

export const FLOAT = `
:is(${FLOATS}, ${BIG}, ${PALETTE}, ${SHEETS}):theme::after { ${TINT} }
:is(${FLOATS}, ${BIG}, ${PALETTE}):theme { isolation: isolate; }

${FLOATS}:theme { border: 1.5px solid var(--resol-line); --resol-cut: inset(0 0 82% 0); animation: ${UNROLL.join(", ")}; }
${HOLDERS}:theme { ${alsoWatch(...UNROLL)} }
${FLOATS}[data-side="top"]:theme { --resol-cut: inset(82% 0 0 0); }
${FLOATS}[data-side="left"]:theme { --resol-cut: inset(0 0 0 82%); }
${FLOATS}[data-side="right"]:theme { --resol-cut: inset(0 82% 0 0); }
${FLOATS}[data-closing]:theme { animation: ${ROLL.join(", ")}; }
${HOLDERS}[data-closing]:theme { ${alsoWatch(...ROLL)} }
${content(FLOATS, `resol-near-soft ${t(180)} step-end`)}
${FLOATS}:theme::after { animation: resol-near-tint ${t(180)} step-end; }
${leaves(FLOATS, 120)}

${ui("modal")}:theme { ${alsoWatch(`resol-wide ${t(190)} ${OPEN}`, `resol-clear ${t(250)} step-end`)} }
${ui("modal")}[data-closing]:theme { ${alsoWatch(`resol-narrow ${t(240)} ${SHUT} forwards`, `resol-coarse ${t(230)} step-end forwards`)} }
${TOAST}:theme { position: relative; overflow: clip; animation: resol-wide ${t(190)} ${OPEN}, resol-clear ${t(250)} step-end; }
${TOAST}[data-closing]:theme { pointer-events: none; animation: resol-narrow ${t(240)} ${SHUT} forwards, resol-coarse ${t(230)} step-end forwards; }
${content(BIG, `resol-clear-soft ${t(250)} step-end`)}
${BIG}:theme::after { animation: resol-clear-tint ${t(250)} step-end; }
${leaves(BIG, 230)}

${PALETTE}:theme { border: 1.5px solid var(--resol-line); ${alsoWatch(`resol-wide ${t(190)} ${OPEN}`, `resol-clear ${t(230)} step-end`)} }
${PALETTE}[data-closing]:theme { ${alsoWatch(`resol-narrow ${t(200)} ${SHUT} forwards`, `resol-coarse ${t(190)} step-end forwards`)} }
${content(PALETTE, `resol-clear-soft ${t(230)} step-end`)}
${PALETTE}:theme::after { animation: resol-clear-tint ${t(230)} step-end; }
${leaves(PALETTE, 190)}

${SHEETS}:theme { ${alsoWatch(`resol-clear ${t(320)} step-end`)} }
${SHEETS}[data-closing]:theme { ${alsoWatch(`resol-coarse ${t(260)} step-end forwards`)} }
${content(SHEETS, `resol-clear-soft ${t(320)} step-end`)}
${SHEETS}:theme::after { animation: resol-clear-tint ${t(320)} step-end; }
${leaves(SHEETS, 260)}
${ui("drawer")}:theme { border-inline-start: 1.5px solid var(--resol-line); }
${ui("bottom-sheet")}:theme { border-top: 1.5px solid var(--resol-line); }
${ui("bottom-sheet-handle")}:theme { background: var(--resol-line); }

${ui("modal-backdrop")}:theme { animation: resol-show ${t(200)} ease-out; }
${ui("modal-backdrop")}[data-closing]:theme { animation: resol-hide ${t(245)} cubic-bezier(.5,0,.75,.55) forwards; }
${ui("tooltip", "info-tooltip-content")}:theme { animation: resol-small ${t(120)} step-end; }
${ui("tooltip", "info-tooltip-content")}[data-closing]:theme { animation: resol-hide ${t(90)} step-end forwards; }`;

export const FLOAT_KEYFRAMES = `
@keyframes resol-wide { from { clip-path: inset(30% 38%); } to { clip-path: inset(0); } }
@keyframes resol-narrow { from { clip-path: inset(0); opacity: 1; } 99% { clip-path: inset(34% 42%); opacity: 1; } to { clip-path: inset(34% 42%); opacity: 0; } }
@keyframes resol-unroll { from { clip-path: var(--resol-cut); } to { clip-path: inset(0); } }
@keyframes resol-roll { from { clip-path: inset(0); opacity: 1; } 99% { clip-path: var(--resol-cut); opacity: 1; } to { clip-path: var(--resol-cut); opacity: 0; } }`;
