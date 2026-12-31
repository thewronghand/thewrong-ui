import { cast } from "./float";
import { any, EMPTY, HOLD, ON_DOTS, OVER, PLATE, PRESS_DOTS, PRESS_PLAIN, t, ui } from "./ink";

/** 누르면 그 자리에서 점이 번지는 것: 버튼, 누르는 카드, 파일 칸. */

const BUTTON = ui("button");
const FACED = `${BUTTON}:is([data-appearance="filled"], [data-appearance="outlined"])`;
const FILLED = `${BUTTON}[data-appearance="filled"]`;
const LINED = `${BUTTON}[data-appearance="outlined"]`;
const OFF = ':is(:disabled, [aria-disabled="true"], [data-pending])';
const ON = ':not(:disabled, [aria-disabled="true"], [data-pending])';
const SOFT = ':is([data-variant="secondary"], [data-variant="tertiary"])';
const CLEAR = `${BUTTON}[data-appearance="transparent"][data-variant="tertiary"]${ON}`;
const DANGER = '[data-variant="danger"]';
const RAISED_CARD = `${ui("card")}[data-variant="elevated"]`;
export const CARD = `:is(${ui("card")}[data-interactive], ${ui("file-input")}:not([data-disabled]))`;
const PRESSED = `:is(${FACED}${ON}, ${CARD})`;
/** 누르는 카드에서 실제로 눌리는 것은 카드를 덮은 제목의 링크나 버튼이다. 그 위에 올려 둔 버튼, 본문, 바닥글을 누를 때는 카드가 번지지 않는다. */
const COVER = `${ui("card-title")} :is(a, button)`;
const RAISED = `${ui("card")}[data-interactive] :is(${any("card-body", "card-footer")}, ${ui("card-header")} > :not(:has(${ui("card-title")})))`;
const HELD = `:is(${ui("card")}:has(${COVER}:active), ${ui("file-input")}:active)`;
const SHOWN = ":is(:hover, [data-press], [data-dragging])";

/** 번진 정도(0~1). 절반을 넘을 즈음 글자색이 바뀐다. 천천히 섞으면 밝은 강조색에서 짙은 글자가 흰 글자로 갈 때 가운데의 회색이 묻힌다. */
const SPREAD = `var(--riso-grown) * (max(var(--riso-full), var(--riso-dry)) - ${EMPTY}) / ${1 - Number(EMPTY)}`;
const DYED = `clamp(0%, 100% * (0.5 + 8 * (${SPREAD} - 0.5)), 100%)`;

export const PRESS = `
/* 평소에는 파랑뿐이다. 커서 둘레에 분홍 점이 돋고, 누르면 그 자리에서 번져 두 잉크가 겹친다. */
${FACED}:theme { ${HOLD} background: none; border-color: transparent; --riso-lens: 46px; --riso-rest: var(--color-fg-on-primary); --riso-wet: var(--riso-on-over); }
${FACED}:theme::before { ${PLATE} inset: -1px; background: var(--riso-blue); }
${FILLED}${DANGER}:theme { --riso-blend: var(--riso-blend-outside); --riso-rest: var(--color-fg-on-error); --riso-wet: var(--color-fg-on-error); }
${FILLED}${DANGER}:theme::before { background: var(--color-error); }
:is(${FILLED}${SOFT}, ${LINED}):theme { --riso-rest: var(--riso-text); --riso-wet: var(--riso-on-pink); }
${FILLED}${SOFT}:theme::before { background: var(--riso-pale); }
${FILLED}[data-variant="tertiary"]:theme { --riso-rest: var(--color-fg-muted); }
${FILLED}[data-variant="tertiary"]:theme::before { background: var(--color-bg-subtle); }
${LINED}:theme::before { background: none; border: 1.5px solid var(--riso-blue); }
${LINED}[data-variant="primary"]:theme::before { border-width: 2.5px; }
${LINED}[data-variant="tertiary"]:theme { --riso-rest: var(--color-fg-muted); }
${LINED}[data-variant="tertiary"]:theme::before { border-color: var(--riso-line); }
${LINED}${DANGER}:theme { --riso-rest: var(--color-fg-danger); }
${LINED}${DANGER}:theme::before { border-color: var(--color-error); }
${FACED}${ON}:theme { color: color-mix(in srgb, var(--riso-wet) calc(${DYED}), var(--riso-rest)); }
${FACED}${OFF}:theme { color: var(--color-fg-disabled); }
${FILLED}${OFF}:theme::before { background: color-mix(in srgb, var(--riso-blue) 14%, transparent); }
${LINED}${OFF}:theme::before { border-color: var(--color-border-subtle); background: var(--color-bg-disabled); }

/* 누르는 카드는 커서를 따라 옅은 점이 돋는다. */
${ui("card")}:theme { isolation: isolate; border: 1.5px solid var(--riso-line); }
/* 뜬 카드에는 떠 있는 창과 같은 망점 그림자가 진다. 그림자가 테두리를 대신하므로 선은 바깥 선으로 그린다. */
${RAISED_CARD}:theme { ${cast("tag", 44)} outline: 1.5px solid var(--riso-line); outline-offset: -1.5px; }
${RAISED_CARD}[data-selected]:theme { outline-color: var(--riso-over); }
${ui("card")}[data-selected]:theme { border-color: var(--riso-over); box-shadow: none; }
${ui("card")}[data-interactive]:not([data-variant="filled"]):theme, ${ui("file-input")}:theme { background: var(--color-bg-surface); }
${ui("file-input")}:theme { ${HOLD} border: 1.5px dashed var(--riso-blue); }
${ui("file-input")}[data-invalid]:theme { border-color: var(--color-error); }
${ui("file-input")}[data-disabled]:theme { border-color: var(--color-border-default); background: var(--color-bg-disabled); }
${CARD}:theme { --riso-lens: 120px; transition: border-color ${t(200)}; }

${PRESSED}:theme { --track-pointer: 1; --riso-full: ${EMPTY}; transition: --riso-near ${t(260)} ease-out, --riso-full ${t(620)} cubic-bezier(.4,0,.6,1), border-color ${t(200)}; }
${PRESSED}:theme::after { ${PLATE} ${OVER} ${PRESS_PLAIN} visibility: hidden; transition: visibility 0s ${t(300)}; }
${FACED}${ON}:theme::after { inset: -1px; }
:is(${FILLED}${SOFT}, ${CARD}):theme::after { mix-blend-mode: normal; }
${RAISED}:theme { --track-pointer: -1; }
${PRESSED}${SHOWN}:theme::after { visibility: visible; transition: none; }
@media (hover: hover) {
  ${FACED}${ON}:hover:theme { --riso-near: 0.6; }
  /* 옅은 바탕에서는 글이 분홍 점 위에 바로 놓인다. 점 위에서 읽히는 색으로 바꾼다. */
  :is(${FILLED}${SOFT}, ${LINED})${ON}:hover:theme { --riso-rest: var(--riso-on-pink); }
  ${ui("card")}:has(${COVER}:hover):theme, ${ui("file-input")}:hover:theme { --riso-near: 0.4; }
  ${CARD}:hover:theme { border-color: var(--riso-blue); outline-color: var(--riso-blue); ${ON_DOTS} }
}
${ui("card")}[data-selected]:hover:theme { border-color: var(--riso-over); outline-color: var(--riso-over); }
/* 누르고 있는 동안에는 번진 채로 있다가, 떼면 빠진다. */
${FACED}${ON}:active:theme, ${CARD}${HELD}:theme { --riso-full: var(--riso-most, 1); transition: --riso-near ${t(260)} ease-out; }
${CARD}:theme { --riso-most: 0.43; }
${CARD}${HELD}:theme { ${ON_DOTS} }
${FACED}:theme { --riso-most: 1; }
${ui("file-input")}:not([data-disabled], [data-invalid]):is(:hover, [data-dragging]):theme { border-color: var(--riso-over); }
${ui("file-input")}[data-dragging]:theme { --riso-near: 0.55; --riso-lens: 900px; ${ON_DOTS} }
/* 옅은 면과 색이 같아 올린 것이 안 보이지 않게, 바탕에 파랑을 옅게 섞는다. */
@media (hover: hover) { ${CLEAR}:hover:theme { background: color-mix(in srgb, var(--riso-blue) 14%, transparent); } }
${CLEAR}:active:theme { background: var(--color-bg-muted); }
/* 채우지 않은 아이콘 버튼은 그대로 두되 외곽선이 있으면 비활성일 때 버튼처럼 회색 바탕을 깔고, 채운 것은 버튼과 같은 색으로 한다. */
${ui("icon-button")}[data-appearance="outlined"]:disabled:theme { border-color: var(--color-border-subtle); background: var(--color-bg-disabled); color: var(--color-fg-disabled); }
${ui("icon-button")}[data-appearance="filled"]${SOFT}:not(:disabled):theme { background: var(--riso-pale); color: var(--riso-text); }
${ui("icon-button")}[data-appearance="filled"][data-variant="tertiary"]:not(:disabled):theme { background: var(--color-bg-subtle); color: var(--color-fg-muted); }
${ui("icon-button")}[data-appearance="filled"]${SOFT}:not(:disabled):active:theme { background: color-mix(in srgb, var(--riso-pink) 30%, var(--riso-pale)); }
/* 컴포넌트가 그리는 포커스 고리는 판에 가리거나 넘친 것과 함께 잘리므로 바깥에 따로 그린다. */
:is(${FACED}, ${any("toggle-button", "speed-dial-trigger")}, ${ui("chip")} > [aria-pressed]):focus-visible:theme { box-shadow: none; }
:is(${FACED}, ${any("toggle-button", "speed-dial-trigger")}):focus-visible:theme, ${ui("chip")}:has(> [aria-pressed]:focus-visible):theme { outline: 2px solid var(--color-focus-primary); outline-offset: 2px; }
${any("speed-dial-trigger", "speed-dial-action")}:theme { box-shadow: none; border: 1.5px solid var(--riso-blue); }`;

export const PRESS_INK = `${PRESSED}:theme::after { ${PRESS_DOTS} }`;

/** 이름만 다른 둘을 번갈아 걸어, 잇달아 눌러도 처음부터 다시 번진다. 짧게 눌러도 끝까지 번진 뒤에 빠진다. 손가락이나 키보드로 누르면 커서를 올린 때의 글자색이 없으므로, 카드는 점이 있는 동안 글자색도 바꾼다. */
export const PRESS_KEYFRAMES = ["a", "b"].map((name) => `
@keyframes riso-spread-${name} { from { --riso-reach: 0px; --riso-grown: 0; } 35% { --riso-grown: 0; } 82% { --riso-grown: 1; } to { --riso-reach: calc(100% + 34px); --riso-grown: 1; } }
@keyframes riso-dry-${name} { from, 35.4% { --riso-dry: var(--riso-most, 1); animation-timing-function: cubic-bezier(.4,0,.6,1); } to { --riso-dry: ${EMPTY}; } }
@keyframes riso-read-${name} { from, to { ${ON_DOTS} } }`).join("");
export const PRESS_MOTION = ["a", "b"].map((name) => {
  const spread = `riso-spread-${name} ${t(340)} cubic-bezier(.3,.3,.4,1) forwards, riso-dry-${name} ${t(960)} linear`;
  return `
${PRESSED}[data-press="${name}"]:theme { animation: ${spread}; }
${PRESSED}${CARD}[data-press="${name}"]:theme { animation: ${spread}, riso-read-${name} ${t(960)}; }`;
}).join("");
/** 커서를 따라다니지 않고, 올리면 온 면에 작은 점이 고르게 있고 누르는 동안에만 겹친다. */
export const PRESS_STILL = `${PRESSED}:theme { --track-pointer: 0; --riso-lens: 9999px; --riso-reach: calc(100% + 34px); --riso-grown: 1; }
@media (hover: hover) { ${FACED}${ON}:hover:theme { --riso-near: 0.4; } }`;
