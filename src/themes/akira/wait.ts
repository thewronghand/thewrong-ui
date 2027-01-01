import { FRAY, ROWS, SPILL, STATIC } from "./images";
import { FILLING, flat, GROUND, image, INK, mask, OUT, ROW, t, ui } from "./parts";

/** 기다리는 것. 노이즈가 제자리에서 지지직거린다. 끝없이 도는 키프레임에 `var()`를 적으면 브라우저가 장면마다 그 요소의 스타일을 처음부터 다시 풀므로 값을 바로 적는다. */

const PROGRESS = ui("progress");
const KNOWN = `${PROGRESS}:not([data-indeterminate])`;
const ENDLESS = `${PROGRESS}[data-indeterminate]`;
const SKELETON = ui("skeleton");
const SPINNER = ui("spinner");
const NOTE = ui("loading-overlay-indicator");
/** 덮인 내용. */
const COVERED = `[inert]:has(~ [role="status"] > ${ui("loading-overlay")}:not([data-closing]))`;
const TYPING = ".ui-typing-dot";

const SHEET = `${STATIC.width}px ${STATIC.height * STATIC.frames}px`;
const FALL = -STATIC.height * STATIC.frames;
const F = `${FRAY}px`;
const N = "var(--akira-n)";
/** 가장자리가 부서진 면. `ground`에서 네 변의 구멍을 뺀다. */
const crumbled = (ground: string, size: string, side: string) => `mask-image: ${ground}, ${["left", "right", "top", "bottom"].map((name) => mask(`bite-${name}`)).join(", ")};
  mask-size: ${size}, ${side} ${ROW}, ${side} ${ROW}, ${SPILL.long}px ${SPILL.y}px, ${SPILL.long}px ${SPILL.y}px; mask-position: 0 0, 0 0, 100% 0, 0 0, 0 100%;
  mask-repeat: repeat, repeat-y, repeat-y, repeat-x, repeat-x; mask-composite: subtract, add, add, add, add;`;
/** 이웃한 스켈레톤끼리 같은 무늬가 나란히 놓이지 않게 옆으로 민다. */
const SHIFTS = [0, 150, 270];
const crumble = (from: string) => `mask-position: ${from}, 0 ${5 * ROWS}px, 100% ${5 * ROWS}px, ${5 * SPILL.long}px 0, ${5 * SPILL.long}px 100%;`;

export const WAIT = `
${PROGRESS}:theme { position: relative; overflow: hidden; image-rendering: pixelated; }
${PROGRESS}:theme:dir(rtl) { scale: -1 1; }
${PROGRESS}:theme > ${ui("progress-bar")} { opacity: 0; }
${KNOWN}:theme { --akira-n: var(--progress-value); background: ${FILLING}, ${GROUND}; }
/* 끝을 모를 때는 채움이 좌우로 오간다. 양 끝이 지지직거린다. */
${ENDLESS}:theme { --akira-n: .5; background: ${image("fray-left")} calc(${N} * 60% + ${N} * .6 * ${F}) 0 / ${F} ${ROW} repeat-y, ${image("fray-right")} calc((${N} * .6 + .4) * 100% + (${N} * .6 - .6) * ${F}) 0 / ${F} ${ROW} repeat-y,
  ${flat(INK)} calc(${N} * 100% + (${F} - 1px) * (1 - 2 * ${N})) 0 / calc(40% - 2 * ${F} + 2px) 100% no-repeat, ${GROUND}; }

/* 틀이 없다. 노이즈가 상자 언저리에 모여 형태를 이루고, 가장자리는 장면마다 다르게 부서진다. */
${SKELETON}:theme { position: relative; overflow: visible; animation: none; border: 0; background: none; }
${SKELETON}:theme::before { content: ""; position: absolute; inset: ${-SPILL.y * 0.4}px max(${-SPILL.x * 0.3}px, -14%); image-rendering: pixelated; background: ${INK}; ${crumbled(mask("static"), SHEET, `min(${SPILL.x}px, 36%)`)} }

${SPINNER}:theme { animation: none; background: ${INK}; image-rendering: pixelated; mask: ${mask("globe-small")} center / contain no-repeat, ${flat("#000")} 0 0 / 100% 100% no-repeat, ${mask("static")} 0 0 / ${SHEET}; mask-composite: intersect, add, add; }
${SPINNER}:theme > * { display: none; }
${SPINNER}[data-size="large"]:theme { width: 72px; height: 72px; max-width: 72px; mask-image: ${mask("globe-large")}, ${flat("#000")}, ${mask("static")}; }

/* 덮인 내용이 통째로 지지직거린다. 상자는 없고, 문구 둘레만 노이즈가 걷힌다. 걷히는 자리는 낮거나 좁은 상자의 밖으로 나가지 않는다. */
${COVERED}:theme > * { image-rendering: pixelated; mask: ${mask("static")} 0 0 / ${SHEET}; }
${ui("loading-overlay")}:theme { container-type: size; background: none; backdrop-filter: none; }
${NOTE}:theme { isolation: isolate; font-weight: 700; }
${NOTE}:theme::before { content: ""; position: absolute; z-index: -1; pointer-events: none; inset-block: clamp(-20px, (100% - 100cqb) / 2, 0px); left: 50%; width: min(clamp(100% + 112px, 60cqi, 380px), max(100%, 100cqi)); translate: -50% 0; image-rendering: pixelated; background: ${GROUND}; ${crumbled(flat("#000"), "100% 100%", `${SPILL.x}px`)} }

/* 입력 중인 점은 칸이 켜질 때 오른쪽으로 꼬리빛을 뱉고, 끝이 입자로 부서진다. */
${TYPING}:theme { position: relative; width: .46em; height: .46em; border-radius: 0; opacity: 1; background: none; animation: none; }
${TYPING}:theme::before, ${TYPING}:theme::after { content: ""; position: absolute; }
${TYPING}:theme::before { inset: 0; background: ${INK}; }
${TYPING}:theme::after { left: 100%; top: 0; bottom: 0; width: 1.1em; image-rendering: pixelated; background: ${image("dim-right")} 0 0 / 1.1em 100% no-repeat; clip-path: inset(0 100% 0 0); }`;

const LOOP = `${t(1300)} steps(${STATIC.frames}) infinite`;
const DOT_TURN = "calc(1200ms * var(--motion-scale)) step-end calc((var(--akira-dot, 0) - 3) * 400ms * var(--motion-scale)) infinite";
export const WAIT_MOTION = `
${KNOWN}:theme { transition: --akira-n ${t(700)} ${OUT}; animation: akira-flicker ${t(420)} steps(4) infinite; }
${ENDLESS}:theme { animation: akira-go ${t(1150)} cubic-bezier(.6, 0, .4, 1) infinite alternate, akira-fizz ${t(900)} steps(12) infinite; }
${SKELETON}:theme::before { animation: akira-static-0 ${LOOP}; }
${SKELETON}:nth-child(even):theme::before { animation-name: akira-static-1; }
${SKELETON}:nth-child(3n):theme::before { animation-name: akira-static-2; }
${SPINNER}:theme { animation: akira-spit ${t(3100)} step-end infinite; }
${COVERED}:theme > * { animation: akira-melt ${LOOP}; }
${NOTE}:theme::before { animation: akira-crumble ${LOOP}; }
${TYPING}:nth-child(2):theme { --akira-dot: 1; }
${TYPING}:nth-child(3):theme { --akira-dot: 2; }
${TYPING}:theme::before { animation: akira-blink ${DOT_TURN}; }
${TYPING}:theme::after { animation: akira-spill ${DOT_TURN}; }
${ui("progress", "skeleton", "spinner")}[data-offscreen]:theme, ${SKELETON}[data-offscreen]:theme::before { animation-play-state: paused; }`;
/** 멈춘 화면에서는 구체도 멈춘 그림이다. */
export const WAIT_STILL = `
${SPINNER}:theme { mask-image: ${mask("globe-small-still")}, ${flat("#000")}, ${mask("static")}; }
${SPINNER}[data-size="large"]:theme { mask-image: ${mask("globe-large-still")}, ${flat("#000")}, ${mask("static")}; }`;

/** 구체는 가끔 노이즈로 바뀐다. 온 면(둘째 층)을 접으면 그 밑의 노이즈로만 보인다. */
const spit = (at: string, frame?: number) => `${at} { mask-size: contain, ${frame === undefined ? "100% 100%" : "0 0"}, ${SHEET}; mask-position: center, 0 0, ${-30 * (frame ?? 0)}px ${-STATIC.height * (frame ?? 0)}px; }`;
const clip = (at: string, right: number, left: number) => `${at} { clip-path: inset(0 ${right}% 0 ${left}%); }`;
export const WAIT_KEYFRAMES = `
@keyframes akira-flicker { to { background-position-y: ${ROWS}px, 0, 0; } }
@keyframes akira-go { from { --akira-n: 0; } to { --akira-n: 1; } }
@keyframes akira-fizz { to { background-position-y: ${5 * ROWS}px, ${5 * ROWS}px, 0, 0; } }
${SHIFTS.map((shift, index) => `@keyframes akira-static-${index} { from { mask-position: ${shift}px 0, 0 0, 100% 0, 0 0, 0 100%; } to { ${crumble(`${shift}px ${FALL}px`)} } }`).join("\n")}
@keyframes akira-crumble { to { ${crumble("0 0")} } }
@keyframes akira-melt { to { mask-position: 0 ${FALL}px; } }
@keyframes akira-spit { ${[spit("0%, 37%, 86%, 100%"), spit("30%", 1), spit("32%", 2), spit("34.5%", 4), spit("74%", 6), spit("78.5%", 7), spit("83.5%", 9)].join(" ")} }
@keyframes akira-blink { 0% { scale: 1; } 40%, 100% { scale: .5; } }
@keyframes akira-spill { ${[clip("0%", 70, 0), clip("7%", 35, 0), clip("14%", 0, 0), clip("24%", 0, 35), clip("32%", 0, 70), clip("40%, 100%", 0, 100)].join(" ")} }`;
