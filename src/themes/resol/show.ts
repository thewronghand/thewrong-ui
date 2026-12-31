import { blur, dots, FILLED, holes, hue, pick, scenes, t, TINT, ui } from "./grain";
import { TOAST } from "./light";

/** 보여 주는 것. 차트, 단계, 넘겨 보는 장과 사진, 떠오르는 단추. */

const MARKER = ui("stepper-marker"), RAIL = ui("stepper-connector");
const GROW = `${t(300)} cubic-bezier(.3,.7,.3,1)`;
/** 이어진 줄. 점이 앞서 가고 면이 뒤따른다. */
const rail = (way: string) => `background: linear-gradient(${way}, var(--resol-solid) calc(100% * var(--resol-body)), #0000 0), ${dots(4)}; mask: linear-gradient(${way}, #000 calc(100% * var(--resol-head)), #0000 0);`;

const DIAL = ui("speed-dial"), ACTION = ui("speed-dial-action"), LABEL = ui("speed-dial-label");
const WAIT = "var(--resol-wait)";

const SLIDE = ui("carousel-slide"), MARK = ui("carousel-indicator");
const BOX = ui("lightbox"), CONTROL = ui("lightbox-control");
const WHITE = "outline: 1.5px solid #fff; outline-offset: 3px;";

const DRAWN = [28, 22, 17, 14, 11, 9, 7, 5, 4, 3];
/** 화면을 가득 채우는 사진에는 칸을 뽑는 필터가 무거워(장면 하나에 200ms) 흐림과 점을 쓴다. */
const PHOTO = [28, 22, 17, 14, 11, 9, 7, 5];
const SLIDING = [12, 11, 9, 8, 6, 5, 4, 3];
const FOLDING = [3, 5, 7, 10, 14];
const shaded = (cell: number) => hue(cell, Math.min(0.5, cell / 22));
/** 스크롤에 맞춰 나가는 장. 처음 4%까지는 또렷하다. */
const leaving = (write: (cell: number) => string, start: string) => `0%, 4% { ${start} } ${[...SLIDING].reverse().map((cell, index) => `${8 + index * 11.5}% { ${write(cell)} }`).join(" ")} to { ${write(12)} }`;

export const SHOW = `
/* ── 차트 ── */
${ui("chart-marks")}:theme { animation: resol-draw ${t(560)} step-end; }
${ui("chart-tooltip")}:theme { border: 1.5px solid var(--resol-line); }

/* ── 단계 ── 줄이 점으로 늘어났다가 면이 되고, 줄이 닿을 때 다음 네모가 채워진다. */
${MARKER}:theme { position: relative; isolation: isolate; overflow: clip; --resol-tall: 28px; }
${MARKER}[data-status="current"]:theme { border-color: transparent; background: none; color: var(--resol-on); transition: color ${t(60)} ${t(330)}; }
${MARKER}[data-status="current"]:theme::before { content: ""; position: absolute; z-index: -1; inset: -1px; ${FILLED} animation: resol-fill ${t(400)} step-end ${t(160)}, resol-late ${t(161)} step-end; }
${MARKER}[data-status="completed"]:theme { border-color: transparent; background: var(--color-primary-subtle); color: var(--color-fg-default); }
${RAIL}:theme { background: var(--resol-track); }
${RAIL}[data-orientation="horizontal"]:theme { height: 4px; margin-top: -2px; }
${RAIL}[data-orientation="vertical"]:theme { width: 4px; margin-left: -2px; }
${RAIL}:theme::before { content: ""; position: absolute; inset: 0; --resol-head: 0; --resol-body: 0; ${rail("90deg")} transition: --resol-head ${GROW}, --resol-body ${GROW}; }
${RAIL}[data-orientation="vertical"]:theme::before { ${rail("180deg")} }
${RAIL}[data-status="completed"]:theme::before { --resol-head: 1; --resol-body: 1; transition: --resol-head ${GROW}, --resol-body ${t(420)} cubic-bezier(.5,0,.3,1) ${t(150)}; }

/* ── 떠오르는 단추 ── 떠오르지 않고, 가까운 것부터 제자리에서 굵은 점이 단추가 된다. */
${DIAL}:theme [role="menuitem"] { --resol-wait: calc(var(--motion-delay, 0ms) * var(--resol-pace)); animation: resol-show ${t(20)} step-end ${WAIT} backwards; }
${ACTION}:theme { position: relative; isolation: isolate; border: 1.5px solid var(--resol-line); animation: resol-near ${t(200)} step-end ${WAIT} backwards; }
${ACTION}:theme > * { animation: resol-near-soft ${t(200)} step-end ${WAIT} backwards; }
${ACTION}:theme::after { ${TINT} animation: resol-near-tint ${t(200)} step-end ${WAIT} backwards; }
${LABEL}:theme { animation: resol-small ${t(200)} step-end ${WAIT} backwards; }
${DIAL}:theme [data-closing] > [role="menuitem"] { animation: resol-hide ${t(130)} step-end forwards; }
${DIAL} [data-closing] :is(${ACTION}, ${LABEL}):theme { animation: resol-fold ${t(130)} step-end forwards; }
${DIAL} [data-closing] ${ACTION}:theme > * { animation: resol-fold-soft ${t(130)} step-end forwards; }
${DIAL} [data-closing] ${ACTION}:theme::after { animation: resol-fold-tint ${t(130)} step-end forwards; }

/* ── 넘겨 보는 장 ── 화면에 들어온 만큼을 따라간다. 버튼으로 넘기든 손으로 밀든 나가는 장은 굵어지고 들어오는 장은 또렷해진다. */
${MARK}:theme { position: relative; }
${MARK}[data-current]:theme { background: var(--resol-track); }
${MARK}[data-current]:theme::before { content: ""; position: absolute; inset: 0; background: var(--resol-solid); animation: resol-lamp ${t(320)} step-end; }
@supports (animation-timeline: view(inline)) {
  ${SLIDE}:theme { position: relative; isolation: isolate; animation: resol-slide-in step-end both, resol-slide-out step-end forwards; }
  ${SLIDE}:theme > * { animation: resol-slide-in-soft step-end both, resol-slide-out-soft step-end forwards; }
  ${SLIDE}:theme::after { ${TINT} animation: resol-slide-in-tint step-end both, resol-slide-out-tint step-end forwards; }
  ${SLIDE}:theme, ${SLIDE}:theme > *, ${SLIDE}:theme::after { animation-timeline: view(inline); animation-range: entry 0% entry 100%, exit 0% exit 100%; }
}

/* ── 사진 ── 바탕은 두 모드 모두 어둡다. 틀의 색을 바꾸려면 :has()로 페이지를 훑어야 해, 단추는 제 흰 선을 쓴다. */
${BOX}:theme { --color-bg-toast: #141416; --color-fg-toast: #fff; animation: resol-show ${t(140)} ease-out; }
${BOX}[data-closing]:theme { animation: resol-hide ${t(240)} cubic-bezier(.6,0,.8,.5) forwards; }
${BOX}:theme img { animation: resol-photo ${t(320)} step-end; }
${BOX}[data-closing]:theme img { animation: resol-photo-out ${t(220)} step-end forwards; }
${ui("lightbox-backdrop")}:theme { opacity: 1; }
${CONTROL}:theme { background: #37373b; }
${CONTROL}:focus-visible:theme { ${WHITE} --tw-ring-shadow: 0 0 #0000; }
@media (hover: hover) { ${CONTROL}:enabled:hover:theme { opacity: 1; ${WHITE} } }

/* 토스트는 채운 면이라 아이콘까지 글자색이다. */
${TOAST}:theme { --color-toast-tone-success: var(--color-fg-toast); --color-toast-tone-danger: var(--color-fg-toast); }`;

export const SHOW_KEYFRAMES = `
@keyframes resol-draw { ${scenes(DRAWN, 88, (cell) => `${pick(cell)} ${holes(cell)}`, "filter: none; mask: none;")} }
@keyframes resol-late { from, 99% { opacity: 0; } }
@keyframes resol-fold { ${scenes(FOLDING, 100, holes, holes(14, 80))} }
@keyframes resol-fold-soft { ${scenes(FOLDING, 100, blur, blur(14))} }
@keyframes resol-fold-tint { ${scenes(FOLDING, 100, hue, hue(14))} }
@keyframes resol-slide-in { ${scenes(SLIDING, 92, holes, "mask: none;")} }
@keyframes resol-slide-in-soft { ${scenes(SLIDING, 92, blur, "filter: none;")} }
@keyframes resol-slide-in-tint { ${scenes(SLIDING, 92, shaded, "opacity: 0;")} }
@keyframes resol-slide-out { ${leaving(holes, "mask: none;")} }
@keyframes resol-slide-out-soft { ${leaving(blur, "filter: none;")} }
@keyframes resol-slide-out-tint { ${leaving(shaded, "opacity: 0;")} }
@keyframes resol-photo { ${scenes(PHOTO, 90, (cell) => `${blur(cell)} ${holes(cell)}`, "filter: none; mask: none;")} }
@keyframes resol-photo-out { ${scenes([5, 9, 14, 22], 100, (cell) => `${blur(cell)} ${holes(cell)}`, `${blur(28)} ${holes(28)}`)} }`;
