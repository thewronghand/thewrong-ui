import { any, disc, gray, HOLD, ink, OVER, PLATE, t, ui } from "./ink";

/** 기다리는 것과 나아가는 것, 그림이 찍히는 것. */

const SPINNER = ui("spinner");
const PROGRESS = ui("progress");
const BAR = `${PROGRESS}:not([data-indeterminate]) > ${ui("progress-bar")}`;
const MARKER = ui("stepper-marker");
/** 가로 단계를 잇는 선에는 이름표가 없다. */
const rail = (state = "") => `${ui("stepper-step")}[data-orientation="horizontal"]${state}:theme > span:last-child`;
const SKELETON = ui("skeleton");
const TYPING = `:is(${ui("chat-typing")}, ${ui("chat-bubble")}:not([data-side="sent"])) ${ui("typing-dots")}`;
const OVERLAY = ui("loading-overlay");
const EMPTY_ICON = ui("empty-state-icon");
const PHOTO = `${ui("lightbox")}:theme img`;

/** 옅은 점 사이로 조금 굵은 점이 지나간다. 많이 기울이면 키가 큰 곳에서 되풀이되는 무늬의 이음매가 드러난다. 덮개는 96도라 높이 1,700px까지 매끄럽다. */
const wave = (low: number, high: number, width: number, angle = 100) => `linear-gradient(${angle}deg, ${gray(String(low))}, ${gray(String(low))} 30%, ${gray(String(high))} 50%, ${gray(String(low))} 70%, ${gray(String(low))}) calc(var(--riso-drift) * 300% - 100%) 0 / ${width}px 100%`;
const GRAIN = "mask: radial-gradient(circle, #000 0.35px, #0000 1.05px) 0 0 / 5px 5px, radial-gradient(circle, #000 0.35px, #0000 1.05px) 2.5px 2.5px / 5px 5px;";
const swing = (name: string, at: string) => `radial-gradient(circle closest-side, var(--riso-${name}) 94%, #0000) ${at} 50% / var(--riso-disc) var(--riso-disc) no-repeat`;
const SPOT = "radial-gradient(circle, #000 calc(var(--riso-lens) - 0.4px), #0000 calc(var(--riso-lens) + 0.4px))";

export const WAIT = `
/* ── 진행률 ── 분홍이 앞서 찍히고 파랑이 따라와 겹친다. */
${PROGRESS}:theme { ${HOLD} border-radius: 0; background: none; height: 12px; }
${PROGRESS}[data-size="small"]:theme { height: 6px; }
${PROGRESS}:theme::before { ${PLATE} background: var(--riso-blue); ${GRAIN} }
${PROGRESS}:not([data-indeterminate]):theme::after { content: ""; position: absolute; inset: 0 auto 0 0; width: calc(100% * var(--progress-value)); background: var(--riso-blue); transition: width ${t(1000)} cubic-bezier(.3,.1,.2,1) ${t(120)}; }
${ui("progress-bar")}:theme { position: relative; z-index: 1; border-radius: 0; background: var(--riso-over); }
${BAR}:theme { ${OVER} background: var(--riso-pink); transition: width ${t(300)} cubic-bezier(.2,.7,.2,1); }

/* ── 스피너 ── 두 동그라미가 엇갈려 지나간다. */
${SPINNER}:theme { --riso-swing: 30%; --riso-disc: 24px; width: calc(1.85 * var(--riso-disc)); max-width: none; flex: none; height: var(--riso-disc); background: ${swing("pink", "var(--riso-swing)")}, ${swing("blue", "calc(100% - var(--riso-swing))")}; background-blend-mode: var(--riso-blend); }
${SPINNER}[data-size="small"]:theme { --riso-disc: 14px; }
${SPINNER}[data-size="large"]:theme { --riso-disc: 32px; }
${SPINNER}:theme > * { display: none; }

/* ── 단계 ── 지금 단계의 동그라미가 양쪽에서 와서 겹치고, 지난 자리는 분홍이 앞서고 파랑이 덮는다. */
${MARKER}:theme { ${HOLD} border-width: 1.5px; border-color: var(--riso-line); border-radius: 99px; background: var(--color-bg-surface); }
${MARKER}:theme::before, ${MARKER}:theme::after { ${PLATE} inset: -1.5px -22px; ${disc("blue", "-", 14)} --riso-shift: 14px; opacity: 0; transition: --riso-shift ${t(240)} ease-in, opacity ${t(200)}; }
${MARKER}:theme::after { ${OVER} ${disc("pink", "+", 14)} }
${MARKER}[data-status="current"]:theme { border-color: transparent; color: var(--riso-on-over); }
${MARKER}[data-status="current"]:theme::before, ${MARKER}[data-status="current"]:theme::after { --riso-shift: 0px; opacity: 1; transition: --riso-shift ${t(460)} cubic-bezier(.3,1.5,.5,1) ${t(160)}, opacity ${t(120)} ${t(160)}; }
${MARKER}[data-status="completed"]:theme { border-color: var(--riso-blue); color: var(--color-fg-on-primary); }
${MARKER}[data-status="completed"]:theme::before { --riso-shift: 0px; opacity: 1; }
${rail()} { --riso-left: 0; --riso-right: 0; height: 3px; background: ${ink("blue")} 0 0 / calc(100% * var(--riso-right)) 100% no-repeat, ${ink("pink")} 0 0 / calc(100% * var(--riso-left)) 100% no-repeat, var(--riso-line); transition: --riso-left ${t(300)} cubic-bezier(.2,.8,.3,1), --riso-right ${t(420)} cubic-bezier(.4,0,.2,1) ${t(120)}; }
${rail('[data-status="completed"]')} { --riso-left: 1; --riso-right: 1; }

${ui("chart-bar")}:theme { border-radius: 0; }

/* ── 자리 표시와 덮개 ── */
${SKELETON}:theme { border-radius: 0; opacity: 1; background: color-mix(in srgb, var(--riso-line) 45%, transparent); }
${OVERLAY}:theme { ${HOLD} background: color-mix(in srgb, var(--color-bg-surface) 91%, transparent); backdrop-filter: none; }
${ui("loading-overlay-indicator")}:theme { padding: 8px 14px; background: var(--color-bg-surface); box-shadow: 0 0 10px 6px var(--color-bg-surface); }
/* 점은 놓인 자리의 글자색을 따르고, 종이인 줄 아는 대화 안에서만 세 잉크로 찍힌다. */
${["blue", "over", "pink"].map((name, at) => `${TYPING}:theme > :nth-child(${at + 1}) { background: var(--riso-${name}); }`).join("\n")}

/* 크게 보는 그림은 어느 모드에서나 짙은 종이 위에 있다. */
${ui("lightbox")}:theme { --color-bg-toast: #1c1b30; --color-fg-toast: #e6eef8; }
${EMPTY_ICON}:theme { ${HOLD} background: none; color: var(--riso-text); }`;

export const WAIT_INK = `
${SKELETON}:theme { clip-path: inset(1px); background: var(--riso-dots), ${wave(0.34, 0.7, 300)} #575757; background-blend-mode: multiply, normal; filter: var(--riso-shade); }
${OVERLAY}:theme::before { ${PLATE} background: var(--riso-dots), radial-gradient(ellipse 46% 110px, #000 30%, #fff), ${wave(0.36, 0.62, 420, 96)} #5c5c5c; background-blend-mode: multiply, multiply, normal; filter: var(--riso-mist); }
/* 빈 화면의 그림 뒤에는 둥근 망점이 있다. */
${EMPTY_ICON}:theme::before { ${PLATE} inset: -18px; background: var(--riso-dots), radial-gradient(circle closest-side, ${gray("0.62")}, ${gray("0.5")} 50%, #000) #000; background-blend-mode: multiply, normal; filter: var(--riso-dye); }`;

export const WAIT_KEYFRAMES = `
@keyframes riso-swing { from { --riso-swing: 0%; } to { --riso-swing: 100%; } }
@keyframes riso-rise { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0); } }
@keyframes riso-wave { from { --riso-drift: 1; } to { --riso-drift: 0; } }
@keyframes riso-print { from { --riso-lens: 0.4px; } }`;

export const WAIT_MOTION = `
${SPINNER}:theme { animation: riso-swing ${t(760)} cubic-bezier(.65,0,.35,1) infinite alternate; }
/* 막대는 아래에서 올라온다. */
${ui("chart-bar")}:theme { animation: riso-rise ${t(700)} cubic-bezier(.3,.1,.2,1) ${t(140)} backwards; }
${SKELETON}:theme { animation: riso-wave ${t(1800)} linear infinite; }
${OVERLAY}:theme { animation: riso-appear ${t(240)} ease-out; }
${OVERLAY}[data-closing]:theme { animation: riso-gone ${t(260)} ease-in forwards; }
${OVERLAY}:theme::before { animation: riso-wave ${t(1800)} linear infinite; }
/* 그림이 제자리에서 커지는 점으로 찍혀 나온다. */
${PHOTO} { --riso-lens: 4.6px; mask: ${SPOT} 0 0 / 8px 8px, ${SPOT} 4px 4px / 8px 8px; animation: riso-print ${t(460)} cubic-bezier(.4,.2,.8,1) backwards; }
${any("progress", "skeleton", "spinner")}[data-offscreen]:theme { animation-play-state: paused; }`;
