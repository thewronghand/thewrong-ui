import { any, dots, EMPTY, HOLD, ink, PLATE, t, take, ui } from "./ink";
import { alsoWatch } from "./scroll";

/** 떠서 열리는 것, 두 잉크가 만나 뜨는 것, 가장자리에서 나오는 것. */

/** 제 뒤가 어두워지지 않는 것. 망점 그림자가 진다. */
const POP = any("select-panel", "menu", "popover", "picker-panel", "search-box-panel", "suggestion-panel");
const COVERING = any("modal", "command-palette");
const BLOOM = `:is(${POP}, ${COVERING})`;
const CLOSING = ":is([data-closing], [inert])";
/** 안의 내용. 스스로 움직이는 것은 그대로 둔다. */
const INNER = ':not([class*="ui-motion-"], [class*="anima"])';
/** 그 가운데 바로 안에 스크롤 영역이 있는 것. 막대의 자리도 함께 잰다. */
const HOLDER = `${INNER}:not(.ui-scrollbar):has(> .ui-scrollbar)`;

const SENT = `${ui("chat-bubble")}[data-side="sent"]`;
const TIPS = any("tooltip", "info-tooltip-content");
const TOAST = any("toast", "action-toast");
/** 두 잉크가 겹친 면. 안에 놓은 것은 `ground.ts`가 이 면에서 보이게 한다. */
export const FACES = `:is(${TOAST}, ${TIPS}, ${SENT})`;
const SHEETS = any("drawer", "bottom-sheet");
const LABEL = ui("speed-dial-label");
const ACTION = ui("speed-dial-action");

const band = (size: number, color = "over") => `calc(${size} * var(--riso-x)) calc(${size} * var(--riso-y)) 0 0 var(--riso-${color})`;
const bands = (blue: number, pink: number, color = "over") => `box-shadow: ${band(blue, color)}, ${band(pink, "pink")};`;
const RESTING = bands(1.5, 1.5, "blue");
const ROOMY = "--riso-room: calc(var(--riso-apart) + 8px);";
/** 드리운 뒤의 그림자. 귀와 가운데의 크기는 그림에 맞춘다. */
export const cast = (name: string, corner: number) => `border-image: var(--riso-${name}-3) ${corner} / ${corner}px / 32px round;`;

export const FLOAT = `
${BLOOM}:theme { isolation: isolate; border: 1.5px solid transparent; outline: 1.5px solid var(--riso-blue); outline-offset: -1.5px; border-radius: 0; box-shadow: none; background: var(--color-bg-surface); --color-bg-subtle: color-mix(in srgb, var(--riso-pale) 60%, var(--color-bg-surface)); --color-primary-subtle: transparent; }
${POP}:theme { ${cast("shadow", 64)} }
${ui("popover")}:theme { ${HOLD} }

/* 파랑과 분홍이 양쪽에서 와서 겹친 곳에 글이 뜬다. 판은 두고 안의 색면만 옮긴다. 판이 넉넉해지는 것은 움직이는 동안뿐이다. 늘 넉넉하면 안 보이는 자리까지 가로로 스크롤된다. */
${FACES}:theme { isolation: isolate; border-radius: 0; box-shadow: none; background: none; color: var(--riso-ink); }
${TOAST}:theme { --riso-apart: 56px; }
${ui("toast")}:theme { ${HOLD} width: fit-content; max-width: calc(100vw - 32px); padding-inline: 18px; }
${TIPS}:theme { --riso-apart: 14px; }
${ui("chat-bubble")}:theme { border-radius: 0; --riso-apart: 28px; }
${SENT}:theme { ${HOLD} }
${ui("chat-message-list")} > .ui-scrollbar:theme { overflow-x: hidden; }
${FACES}:theme::before, ${FACES}:theme::after { ${PLATE} --riso-shift: 0px; --riso-room: 0px; inset: 0 calc(-1 * var(--riso-room)); background: ${ink("face-blue")} calc(var(--riso-room) - var(--riso-shift)) 0 / calc(100% - 2 * var(--riso-room)) 100% no-repeat; }
${FACES}:theme::after { mix-blend-mode: var(--riso-blend); background-image: ${ink("pink")}; background-position-x: calc(var(--riso-room) + var(--riso-shift)); }

/* 붙어 있는 쪽의 반대편에 두 색 줄이 남는다. */
${ui("drawer")}:theme { --riso-x: -1px; --riso-y: 0px; }
${ui("bottom-sheet")}:theme { --riso-x: 0px; --riso-y: -1px; border-radius: 0; }
${SHEETS}:theme { border: 0; ${RESTING} }
${ui("bottom-sheet-handle")}:theme { border-radius: 0; background: var(--riso-line); }

/* 펼친 단추와 이름표의 망점 그림자. 위의 그림자가 아래 단추를 덮지 않게 가까운 것을 앞에 둔다. */
${ui("speed-dial")}:theme > [role="menu"] { isolation: isolate; }
${[1, 2, 3, 4, 5].map((at) => `${ui("speed-dial")}:theme > [role="menu"] > :nth-child(${at}) { z-index: ${6 - at}; }`).join("\n")}
${LABEL}:theme { ${HOLD} background: var(--riso-face); color: var(--riso-ink); }
${ACTION}:theme::before { content: ""; position: absolute; z-index: -1; inset: -33.5px; background: var(--riso-round-3) 50% / 112px 112px no-repeat; pointer-events: none; }
${LABEL}:theme::before { content: ""; position: absolute; inset: 0; border: 1px solid transparent; ${cast("tag", 44)} pointer-events: none; }`;

/** 종이색 점이 제자리에서 커지며 이어져 면이 된다. 막이 없는 것은 바탕과 종이색이 비슷해 점이 안 보이므로, 조금 짙은 점이 바로 앞에 선다. */
export const FLOAT_INK = `
${BLOOM}:theme::after { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; visibility: hidden; ${take("level")} ${dots("var(--riso-level)", "paper")} }
${POP}:theme::before { content: ""; position: absolute; inset: 0; z-index: -2; pointer-events: none; visibility: hidden; ${take("sheet")} ${dots("var(--riso-sheet)", "shade")} }`;

export const FLOAT_KEYFRAMES = `
@keyframes riso-bloom { 0% { background-color: transparent; outline-color: transparent; --riso-level: ${EMPTY}; --riso-sheet: ${EMPTY}; } 50% { outline-color: transparent; } 65% { --riso-sheet: 1; } 95% { --riso-level: 1; } 99% { background-color: transparent; --riso-level: 1; --riso-sheet: 1; } 100% { --riso-level: 1; --riso-sheet: 1; } }
@keyframes riso-shown { 0%, 99% { visibility: visible; } 100% { visibility: hidden; } }
@keyframes riso-fade { from { background-color: transparent; outline-color: transparent; --riso-sheet: 1; --riso-level: 1; } to { background-color: transparent; outline-color: transparent; --riso-sheet: 0; --riso-level: 0; } }
@keyframes riso-appear { from { opacity: 0; } }
@keyframes riso-gone { to { opacity: 0; } }
@keyframes riso-hold { from, to { visibility: visible; } }
${["shadow", "tag"].map((name) => `@keyframes riso-cast-${name} { 0% { border-image-source: none; } 30% { border-image-source: var(--riso-${name}-1); } 65% { border-image-source: var(--riso-${name}-2); } }`).join("\n")}
@keyframes riso-cast-round { 0% { background-image: none; } 30% { background-image: var(--riso-round-1); } 65% { background-image: var(--riso-round-2); } }
@keyframes riso-uncast { 0% { border-image-source: var(--riso-shadow-2); } 50% { border-image-source: var(--riso-shadow-1); } 99%, 100% { border-image-source: none; } }
@keyframes riso-meet { from, 99.9% { ${ROOMY} } from { --riso-shift: var(--riso-apart); opacity: 0; } 35% { opacity: 1; } }
@keyframes riso-part { from, to { ${ROOMY} } to { --riso-shift: var(--riso-apart); opacity: 0; } }
@keyframes riso-reveal { 0%, 40% { color: transparent; } }
@keyframes riso-lead { 0% { ${bands(0, 0)} } 12%, 28% { ${bands(20, 48)} } 100% { ${RESTING} } }
@keyframes riso-trail { 0% { ${RESTING} } 45%, 70% { ${bands(34, 76)} } 100% { ${bands(0, 0)} } }`;

/**
 * 모달, 드로어, 시트, 팝오버는 `AnimatePresence`가 컴포넌트의 시간이 지나면 지운다. 닫는 움직임은 그보다 짧아야 끊기지 않는다.
 * CSS 애니메이션은 두 프레임쯤 늦게 시작하므로 그만큼 일찍 끝낸다. 나머지 떠 있는 것은 CSS가 끝나기를 기다려 지운다.
 */
const leave = (time: number) => `max(0ms, calc(${time}ms * var(--riso-pace) - 32ms))`;
const bloomIn = `riso-bloom ${t(340)} linear backwards`;
const popIn = [bloomIn, `riso-cast-shadow ${t(220)} linear ${t(240)} backwards`];
const innerIn = `riso-appear ${t(180)} ease-out ${t(200)} backwards`;
const innerOut = `riso-gone ${t(90)} forwards`;
const popOut = [`riso-fade ${t(230)} ease-in forwards`, `riso-uncast ${t(130)} linear forwards`];

export const FLOAT_MOTION = `
/* 컴포넌트의 커지거나 흐려지는 움직임은 쓰지 않는다. */
${BLOOM}:theme { opacity: 1 !important; scale: 1 !important; }
${any("modal", "popover")}:theme { transform: none !important; }
${ui("modal")}:theme { inset: 0; margin: auto; height: fit-content; }
${COVERING}:theme { ${alsoWatch(bloomIn)} }
${POP}:theme { animation: ${popIn.join(", ")}; }
/* 이 둘은 안쪽의 것이 스크롤한다. 나머지는 스스로 스크롤해 바깥에서 잰다. */
${any("select-panel", "popover")}:theme { ${alsoWatch(...popIn)} }
${BLOOM}:theme > ${INNER} { animation: ${innerIn}; }
${BLOOM}:theme > ${HOLDER} { ${alsoWatch(innerIn)} }
${POP}${CLOSING}:theme { animation: ${popOut.join(", ")}; }
${ui("select-panel")}[data-closing]:theme { ${alsoWatch(...popOut)} }
${ui("modal")}${CLOSING}:theme { ${alsoWatch(`riso-fade ${leave(250)} ease-in forwards`)} }
${ui("command-palette")}${CLOSING}:theme { ${alsoWatch(`riso-fade ${t(230)} ease-in forwards`)} }
${ui("popover")}[data-closing]:theme { ${alsoWatch(`riso-fade ${leave(150)} ease-in forwards`, `riso-uncast ${leave(130)} linear forwards`)} }
${BLOOM}${CLOSING}:theme > ${INNER} { animation: ${innerOut}; }
${BLOOM}${CLOSING}:theme > ${HOLDER} { ${alsoWatch(innerOut)} }

${FACES}:theme::before, ${FACES}:theme::after { animation: riso-meet ${t(480)} cubic-bezier(.2,1.25,.4,1) backwards; }
${ui("action-toast")}:theme { opacity: 1 !important; transform: none !important; }
${ui("toast")}.ui-toast:theme { animation: none; }
${TOAST}:theme > * { animation: riso-appear ${t(200)} ease-out ${t(200)} backwards; }
:is(${TIPS}, ${SENT}):theme { animation: riso-reveal ${t(260)} ease-out backwards; }
/* 판이 다 갈라질 때까지 지워지지 않게 붙들어 둔다. */
${ui("toast")}[data-closing].ui-toast:theme { animation: riso-hold ${t(300)} forwards; }
${TOAST}[data-closing]:theme::before, ${TOAST}[data-closing]:theme::after { animation: riso-part ${t(280)} ease-in forwards; }
${TOAST}[data-closing]:theme > * { animation: riso-gone ${t(100)} forwards; }

/* 들어올 때는 분홍과 보라 띠가 앞서고, 나갈 때는 종이가 먼저 빠지고 두 띠가 뒤따른다. 띠는 지워지기 전에 0이 된다. */
${SHEETS}:theme { animation: riso-lead ${t(720)} cubic-bezier(.3,0,.2,1) both; }
${ui("drawer")}[inert]:theme { animation: riso-trail ${leave(380)} linear both; }
${ui("bottom-sheet")}[inert]:theme { animation: riso-trail ${leave(400)} linear both; }

${ACTION}:theme::before { animation: riso-cast-round ${t(220)} linear ${t(120)} backwards; }
${LABEL}:theme::before { animation: riso-cast-tag ${t(220)} linear ${t(120)} backwards; }`;

/** 점이 돋는 동안에만 점을 그리는 층이 보인다. */
export const FLOAT_INK_MOTION = `
${BLOOM}:theme::after, ${POP}:theme::before { animation: riso-shown ${t(340)} linear backwards; }
${BLOOM}${CLOSING}:theme::after, ${POP}${CLOSING}:theme::before { visibility: visible; animation: none; }`;
/** 점을 그리지 못하는 브라우저에서는 창이 옅어지며 여닫힌다. 투명도는 컴포넌트의 것을 끄느라 고정해 두었다. */
export const FLOAT_PLAIN = `
@keyframes riso-bloom { from { filter: opacity(0); } }
@keyframes riso-fade { to { filter: opacity(0); } }`;
