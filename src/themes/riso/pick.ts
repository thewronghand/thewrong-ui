import { any, disc, gray, HOLD, ink, MEETING, OVER, PLATE, t, take, ui } from "./ink";

/** 고르는 것과 값을 끄는 것. 두 잉크가 따로 와서 겹치거나, 분홍이 앞서고 파랑이 따라온다. */

const TICK = any("checkbox", "checkbox-group-box", "table-checkbox");
/** 덜 고른 것도 표시가 있으므로 고른 것과 같게 칠한다. */
const TICKED = `:is(input:checked + ${TICK}, ${TICK}[data-indeterminate])`;
const RADIO = ui("radio-indicator");
const PICKED_RADIO = `input:checked + ${ui("radio")}`;
const PICK = `:is(${ui("chip")}[data-selectable], ${ui("toggle-button")})`;
const PICKED = `:is(${ui("chip")}[data-selected], ${ui("toggle-button")}[data-pressed])`;
const SWITCH = ui("switch");
const THUMB = ui("switch-thumb");
const GLIDERS = any("segmented-control", "tabs-list");
const SLIDER = ui("slider");
const RANGE = ui("range-slider");
const DAY = ui("picker-day-marker");
const FILL = ui("rating-star-fill");
/** 끈 것은 회색 판 하나로 그린다. */
const GREY = "--riso-blue: var(--color-border-default); --riso-pink: var(--color-border-default); --riso-over: var(--color-border-default); --riso-blend: normal;";

/** 남은 자리의 작은 점. */
const SPECKS = [0, 2.5].map((at) => `radial-gradient(circle, var(--riso-blue) 0.35px, #0000 1.05px) ${at}px ${at}px / 5px 5px`).join(", ");
const grain = (inner: string, outer: string) => `mask: ${[0, 2.5].map((at) => `radial-gradient(circle, #000 ${inner}, #0000 ${outer}) ${at}px ${at}px / 5px 5px`).join(", ")};`;
const filled = (value: string) => `calc(11px + (100% - 22px) * ${value})`;
const TRACK = `background: ${ink("pink")} 0 0 / ${filled("var(--slider-value)")} 100% no-repeat, ${ink("blue")} 0 0 / ${filled("var(--riso-lag)")} 100% no-repeat, ${SPECKS}; background-blend-mode: var(--riso-blend), normal, normal, normal;`;
const half = (name: string, sign: string) => `${ink(name)} calc(7px ${sign} var(--riso-shift)) 0 / 8px 100% no-repeat`;
const GRIP = `border: 0; background: ${half("pink", "+")}, ${half("blue", "-")}; background-blend-mode: var(--riso-blend), normal;`;
const SPRING = "cubic-bezier(.3,1.5,.5,1)";
/** 늦게 쫓아오는 파랑. 앱이 값을 이어서 바꾸는 동안에는 바로 간다(`use-streaming`). */
const LATE = `calc(${t(520)} * var(--slider-chase, 1)) cubic-bezier(.3,.2,.3,1)`;

export const PICK_RULES = `
/* ── 체크박스 ── 파랑 칸 위에 분홍 동그라미가 찍힌다. */
${TICK}:theme { ${HOLD} border-color: transparent; background: none; }
${TICK}:theme::before { ${PLATE} inset: 1px; border: 1.5px solid var(--riso-blue); border-radius: inherit; transition: background-color ${t(110)}; }
${TICK}:theme::after { ${PLATE} ${OVER} inset: 1px; border-radius: 99px; background: var(--riso-pink); scale: 0; transition: scale ${t(180)} ease-in; }
${TICKED}:theme { color: var(--riso-on-over); }
${TICKED}:theme::before { background: var(--riso-blue); }
${TICKED}:theme::after { scale: 1; transition: scale ${t(340)} cubic-bezier(.3,1.9,.5,1) ${t(60)}; }
${ui("checkbox-group-box")}[data-invalid]:theme::before { border-color: var(--color-error); }
:disabled ~ :is(${TICK}, ${ui("radio")}, ${SWITCH}, ${THUMB}):theme, ${PICK}:is(:disabled, [data-disabled]):theme { ${GREY} }

/* ── 라디오 ── 파랑과 분홍 동그라미가 양쪽에서 와서 겹친다. */
${ui("radio")}:theme { border: 0; padding-inline: 0; background: none; min-height: 0; padding-block: 4px; }
${PICKED_RADIO}:theme { background: none; }
${RADIO}:theme { ${HOLD} overflow: hidden; border: 1.5px solid var(--riso-blue); background: none; }
@media (hover: hover) { :where(:enabled:not(:checked):hover) + ${ui("radio")} ${RADIO}:theme { background: var(--riso-pale); } }
${ui("radio-dot")}:theme { display: none; }
${RADIO}:theme::before, ${RADIO}:theme::after { ${PLATE} inset: 3px; border-radius: 99px; background: var(--riso-blue); translate: -18px 0; transition: translate ${t(200)} ease-in; }
${RADIO}:theme::after { ${OVER} background: var(--riso-pink); translate: 18px 0; }
${PICKED_RADIO} ${RADIO}:theme::before, ${PICKED_RADIO} ${RADIO}:theme::after { translate: 0 0; transition: translate ${t(460)} ${SPRING}; }

/* ── 칩과 토글 버튼 ── 고르면 파랑과 분홍 판이 양옆에서 와서 겹친다. */
${PICK}:theme { ${HOLD} overflow: clip; border: 1.5px solid var(--riso-line); background: none; color: var(--riso-text); transition: --riso-near ${t(240)} ease-out, color ${t(120)}, border-color ${t(160)}; }
${PICK}:theme::before { ${PLATE} inset: -1.5px; --riso-left: 0; ${MEETING} transition: --riso-left ${t(220)} ease-in; }
/* 상태의 색이 있는 칩은 두 판이 모두 그 색이다. */
${["success", "warning", "error"].map((color) => `${ui("chip")}[data-selectable][data-color="${color}"]:not([data-disabled]):theme { ${["blue", "pink", "over"].map((name) => `--riso-${name}: var(--color-${color});`).join(" ")} --riso-on-over: var(--color-fg-on-${color}); --riso-blend: normal; }`).join("\n")}
${PICKED}:theme::before { --riso-left: 1; transition: --riso-left ${t(380)} cubic-bezier(.2,.8,.3,1); }
${PICKED}:theme { border-color: var(--riso-over); color: var(--riso-on-over); transition: color ${t(120)} ${t(180)}, border-color ${t(100)} ${t(260)}; }
${PICK}:is(:disabled, [data-disabled]):not([data-selected], [data-pressed]):theme { border-color: var(--color-border-subtle); background: var(--color-bg-disabled); color: var(--color-fg-disabled); }
@media (hover: hover) { ${PICK}:not([data-selected], [data-pressed], [data-disabled], :disabled):hover:theme { border-color: var(--riso-blue); } }
${ui("chip")}:theme { border-radius: 0; }
/* 상태를 나타내는 칩은 저마다의 색이다. */
${ui("chip")}[data-color="neutral"]:not([data-selectable], [data-disabled]):theme { border-color: transparent; background: var(--riso-pale); color: var(--riso-text); }

/* ── 별점 ── 파랑 윤곽 안을 분홍이 차례로 채운다. */
${ui("rating")}:theme { --riso-stars: var(--rating-value); transition: --riso-stars ${t(620)} linear; }
${ui("rating-star")}:theme { isolation: isolate; }
${ui("rating-star")}:theme > span:first-child { color: var(--riso-blue); }
${FILL}:theme { ${OVER} width: 100% !important; color: var(--riso-pink); clip-path: inset(0 calc(100% * (1 - clamp(0, var(--riso-stars) - var(--rating-index), 1))) 0 0); }
${ui("rating")}[data-disabled]:theme { ${GREY} }

/* ── 슬라이더 ── 손잡이는 두 잉크가 겹친 막대이고, 잡으면 두 색으로 갈라진다. 끌면 분홍이 바로 따라가고 파랑이 늦게 쫓아와 겹친다. 남은 곳은 작은 점이다. */
${SLIDER}:theme { --riso-lag: var(--slider-value); transition: --riso-lag ${LATE}, --riso-shift ${t(240)} ${SPRING}; }
${SLIDER}:theme::-webkit-slider-runnable-track { ${TRACK} }
${SLIDER}:theme::-moz-range-track { ${TRACK} }
${SLIDER}:theme::-moz-range-progress { background: none; }
${RANGE}:theme { isolation: isolate; --riso-lag: var(--range-start); --riso-lag-end: var(--range-end); transition: --riso-lag ${LATE}, --riso-lag-end ${LATE}; }
${RANGE}:theme::before { background: linear-gradient(90deg, #0000 ${filled("var(--riso-lag)")}, var(--riso-blue) 0 ${filled("var(--riso-lag-end)")}, #0000 0), ${SPECKS}; }
${RANGE}:theme::after { ${OVER} background: var(--riso-pink); }
${RANGE} .ui-slider:theme { transition: --riso-shift ${t(240)} ${SPRING}; }
${SLIDER}:active:theme, ${RANGE}[data-dragging] .ui-slider:focus:theme { --riso-shift: 5px; }
:is(${SLIDER}, ${RANGE} .ui-slider):theme::-webkit-slider-thumb { ${GRIP} }
:is(${SLIDER}, ${RANGE} .ui-slider):theme::-moz-range-thumb { ${GRIP} }
:is(${SLIDER}:disabled, ${RANGE}[data-disabled]):theme { ${GREY} }

/* ── 날짜 ── 고른 날에 파랑과 분홍 동그라미가 양쪽에서 와서 겹친다. */
${DAY}:theme { isolation: isolate; border-radius: 99px; --color-bg-subtle: transparent; }
${DAY}[data-selected]:theme { background: none; }
${DAY}:theme::before, ${DAY}:theme::after { ${PLATE} inset: 0 -16px; ${disc("blue", "-", 18)} --riso-shift: 10px; opacity: 0; }
${DAY}:theme::after { ${OVER} ${disc("pink", "+", 18)} }
${DAY}[data-selected]:theme::before, ${DAY}[data-selected]:theme::after { --riso-shift: 0px; opacity: 1; transition: --riso-shift ${t(420)} ${SPRING}, opacity ${t(100)}; }
${any("picker-day", "picker-month")}:theme { --color-bg-muted: var(--riso-pale); }
${any("picker-day", "picker-month")}[data-selected]:theme { --color-fg-on-primary: var(--riso-on-over); }

/* ── 스위치 ── 꺼지면 작은 점, 켜지면 꽉 찬 면. 손잡이에 분홍이 한 박자 늦게 찍힌다. */
${SWITCH}:theme { isolation: isolate; background: none; border-radius: 99px; --riso-lens: 0.7px; transition: --riso-lens ${t(320)} ease-out; }
${SWITCH}:theme::before { ${PLATE} ${take("lens")} border-radius: 99px; background: var(--riso-blue); ${grain("calc(var(--riso-lens) - 0.35px)", "calc(var(--riso-lens) + 0.35px)")} }
${SWITCH}:theme::after { ${PLATE} border-radius: 99px; border: 1.5px solid var(--riso-blue); }
input:checked + ${SWITCH}:theme { --riso-lens: 3px; }
${THUMB}:theme { background: var(--riso-blue); box-shadow: none; transition: translate ${t(220)} cubic-bezier(.3,1.2,.4,1), background-color ${t(160)}; }
input:checked ~ ${THUMB}:theme { background: var(--riso-pink); transition: translate ${t(220)} cubic-bezier(.3,1.2,.4,1), background-color ${t(120)} ${t(330)}; }
${THUMB}:theme::after { content: ""; position: absolute; inset: 0; border-radius: 99px; background: var(--riso-pink); transform: translate(-7px, 2px) scale(0.2); opacity: 0; transition: transform ${t(360)} cubic-bezier(.3,1.4,.5,1), opacity ${t(120)}; }
input:checked ~ ${THUMB}:theme::after { opacity: 1; transform: none; transition-delay: ${t(90)}; }
input:checked:disabled ~ ${THUMB}:theme { background: var(--color-bg-surface); --riso-pink: var(--color-bg-surface); }

/* ── 하나 고르기와 탭 ── 분홍이 먼저 가고 파랑이 뒤따라 겹친다. 떨어져 있는 동안에만 두 색이 보인다. */
${GLIDERS}:theme { isolation: isolate; --riso-from: var(--glide-start, 0px); --riso-to: var(--glide-end, 0px); --riso-from-late: var(--glide-start, 0px); --riso-to-late: var(--glide-end, 0px); }
${GLIDERS}[data-gliding]:theme { transition: ${["from", "to"].map((name) => `--riso-${name} ${t(300)} cubic-bezier(.2,.8,.3,1), --riso-${name}-late ${t(440)} cubic-bezier(.4,0,.2,1) ${t(90)}`).join(", ")}; }
${ui("segmented-control")}:theme { background: var(--color-bg-surface); border: 1.5px solid var(--riso-line); }
${ui("segmented-control-indicator")}:theme { visibility: hidden; }
${GLIDERS}:theme::before, ${GLIDERS}:theme::after { ${take("from", "to", "from-late", "to-late")} content: ""; position: absolute; z-index: 0; pointer-events: none; opacity: var(--glide-on, 0); left: var(--riso-from-late); width: calc(var(--riso-to-late) - var(--riso-from-late)); background: var(--riso-blue); }
${GLIDERS}:theme::after { ${OVER} left: var(--riso-from); width: calc(var(--riso-to) - var(--riso-from)); background: var(--riso-pink); }
${ui("segmented-control")}:theme::before, ${ui("segmented-control")}:theme::after { inset-block: 4px; }
${ui("tabs-list")}:theme::before, ${ui("tabs-list")}:theme::after { bottom: -2px; height: 4px; }
input:checked + ${ui("segmented-control-option")}:theme { color: var(--riso-on-over); transition: color ${t(160)} ${t(140)}; }
${GLIDERS}:has(input:checked:disabled, [data-selected]:disabled):theme { ${GREY} }
${ui("tabs-tab")}[data-selected]:theme { border-color: transparent; font-weight: 700; }
${ui("tabs-tab")}[data-selected]:enabled:theme { color: var(--riso-text); }`;

/** 별을 진하기로 칠하고 점 그림을 곱해 끊으므로 다른 아이콘을 써도 된다. */
export const PICK_INK = `
${FILL}:theme { isolation: isolate; background: #000; clip-path: none; color: ${gray("(0.2 + 0.8 * clamp(0, var(--riso-stars) - var(--rating-index), 1))")}; filter: var(--riso-dye); }
${FILL}:theme::after { content: ""; position: absolute; inset: 0; background: var(--riso-dots-small); mix-blend-mode: multiply; }
${ui("rating")}[data-disabled] ${FILL}:theme { filter: var(--riso-shade); }`;
