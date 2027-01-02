import { blinds, CORAL, NIGHT_INK, OUT, ROSE, ACROSS_FILL, see, t, ui, VIOLET, wash } from "./light";
import { WAVE } from "./images";

/** 쓰는 칸과 값을 끄는 막대. 막대는 가로로 누운 노을이고, 오른쪽으로 갈수록 해가 온전해진다. */

/** 이름표가 테두리에 끼는 칸은 테두리를 안쪽의 fieldset이 그린다. */
const FIELD = `:is(${ui("input", "select")}:not([data-variant="line"], [data-variant="hero"]), ${ui("textarea", "autocomplete", "tag-input", "date-input", "time-input", "number-input", "search-box-field", "chat-composer")}):not([data-floating-label])`;
const FLOATING = "[data-ui][data-floating-label]";
const WRITING = ":is(:focus-within, :focus, [data-open])";
const STEP = ui("number-input-button");
const PLUS = "";
const MINUS = ":first-child";

const SLIDER = `${ui("slider")}:not(${ui("range-slider")} > *)`;
const RANGE = ui("range-slider");
const GRIPS = `:is(${SLIDER}, ${RANGE} > input)`;
/** 누를 수 없는 막대에서 값만큼 채운 자리. */
const DULL = "color-mix(in srgb, var(--color-fg-disabled) 40%, var(--color-bg-disabled))";
const OFF = `:is(${SLIDER}:disabled, ${RANGE}[data-disabled] > input)`;
/** 공용 규칙(포인터로 잡았을 때 고리를 지우는 것 포함)보다 앞서게 \`:not(#_)\`을 붙인다. 모르는 가상 요소가 섞이면 규칙이 통째로 버려지므로 브라우저마다 따로 적는다. */
const onGrip = (selector: string, rule: string) => ["-webkit-slider-thumb", "-moz-range-thumb"].map((name) => `${selector}:not(#_):theme::${name} { ${rule} }`).join("\n");
const onTrack = (selector: string, rule: string) => ["-webkit-slider-runnable-track", "-moz-range-track"].map((name) => `${selector}:theme::${name} { ${rule} }`).join("\n");
const SURFACE = "var(--color-bg-surface)";
const rings = (gap: number, color: string, width: number, second = "") => `box-shadow: 0 0 0 ${gap}px ${SURFACE}, 0 0 0 ${gap + width}px ${color}${second};`;
const second = (from: number, width: number) => `, 0 0 0 ${from}px ${SURFACE}, 0 0 0 ${from + width}px ${VIOLET}`;
const HALF = "var(--slider-thumb-width) / 2";
const place = (value: string) => `calc(${value} * (100% - var(--slider-thumb-width)) + ${HALF})`;

/** 늦게 따라오는 시간. 앱이 값을 이어서 바꾸는 동안에는 0이다(`use-streaming`). */
const chase = (ms: number) => `calc(${t(ms)} * var(--slider-chase, 1))`;

const PROGRESS = ui("progress");
const METER = ui("level-meter-segment");
const lines = (color: string) => `repeating-linear-gradient(to top, ${color} 0 var(--synth-thick), #0000 0 5px)`;

export const FIELDS = `
${FIELD}:theme { background: var(--color-bg-faint); border: 1.5px solid var(--color-border-default); box-shadow: none; transition: background-color ${t(200)}, border-color ${t(160)}; }
${FIELD}[data-disabled]:theme { background: var(--color-bg-disabled); border-color: var(--color-border-subtle); }
${FIELD}[data-invalid]:theme { border-color: var(--color-border-danger); }
${FIELD}${WRITING}:theme { background: var(--synth-raised); border-color: var(--color-focus-primary); --tw-ring-shadow: 0 0 #0000; outline: 1px solid var(--color-focus-primary); outline-offset: 0; }
/* 읽기 전용은 포커스가 가도 쓰는 칸처럼 밝아지지 않는다. */
${FIELD}:not(:where(${ui("select")}, [data-disabled])):has(:where(input, textarea)[readonly]):theme { background: var(--synth-locked); }
${FIELD}[data-invalid]${WRITING}:theme { border-color: var(--color-focus-danger); outline: 2px solid var(--color-focus-danger); }
${FLOATING}${WRITING}:not([data-invalid]):theme > fieldset { border-color: var(--color-focus-primary); }
${ui("number-input", "date-input", "time-input", "tag-input", "autocomplete")} ${FIELD}:theme { border: 0; outline: 0; background: none; }

/* ── 숫자 ── 더하면 해가 뜨고 빼면 진다. 누른 단추에 살이 차올랐다가 빠지고, 숫자는 같은 쪽에서 살로 열리며 들어온다. */
${STEP}:theme { position: relative; isolation: isolate; transition: color ${t(200)}; }
${STEP}${PLUS}:theme::before { content: ""; position: absolute; z-index: -1; inset: 0; --synth-open: 0; ${see("sky", "18px")} mask: ${blinds({ way: "to top", count: 5, step: 8 })}; transition: --synth-open ${t(460)} ${OUT}; }
${STEP}${MINUS}:theme::before { background: linear-gradient(#5b2a9c 34%, #7a2f9c 0 52%, #5b2a9c 0 58%, #a72f92 0); mask-image: ${blinds({ count: 5, step: 8 })}; }
@media (hover: hover) { ${ui("date-input", "time-input")} button:enabled:hover:theme { background: ${wash(10)}; } }
@media (hover: hover) { ${STEP}:enabled:hover:theme { background: ${wash(10)}; } }
${STEP}:enabled:active:theme { color: ${NIGHT_INK}; background: none; transition-duration: ${t(60)}; }
${STEP}:enabled${MINUS}:active:theme { color: #fff; }
${STEP}:enabled:active:theme::before { --synth-open: 1; transition-duration: ${t(110)}; }
${ui("number-input")}[data-stepped]:theme input { mask: var(--synth-moving) ${blinds({ way: "calc(90deg - 90deg * var(--step-direction, 1))", count: 5, step: 6 })}; animation: synth-step-a ${t(360)} ${OUT}; }
${ui("number-input")}[data-stepped="b"]:theme input { animation-name: synth-step-b; }

/* ── 슬라이더 ── 손잡이는 네온 고리를 두른 해다. 고리와 해 사이는 바탕색으로 띄우고, 올리거나 잡으면 고리가 하나 더 켜진다. */
${SLIDER}:theme { --synth-late: var(--slider-value); --synth-now: ${place("var(--synth-late)")}; transition: --synth-late ${chase(520)} ${OUT}; }
${onTrack(SLIDER, `border: 0; background: linear-gradient(90deg, #0000 var(--synth-now), var(--slider-track-rest) 0), ${ACROSS_FILL};`)}
${SLIDER}:theme::-moz-range-progress { background: none; }
${onGrip(GRIPS, `border: 0; background: var(--synth-rise) 0 calc(round(var(--slider-value, 1) * 11, 1) / 11 * 100%) / 100% 1200% no-repeat, #8a2fa0; ${rings(3, ROSE, 2)} transition: box-shadow ${t(220)} ${OUT};`)}
${onGrip(`${RANGE} > input`, "background-position: 0 100%, 0 0;")}
@media (hover: hover) { ${onGrip(`${GRIPS}:hover`, rings(3, CORAL, 2, second(7, 1.5)))} }
${onGrip(`${GRIPS}:active`, rings(4, CORAL, 2, second(9, 2)))}
${onGrip(`${GRIPS}:focus-visible:not([data-by-pointer] > *)`, rings(3, "var(--color-focus-primary)", 2.5))}
${RANGE}:theme { --synth-low: var(--range-start); --synth-high: var(--range-end); transition: --synth-low ${chase(520)} ${OUT}, --synth-high ${chase(520)} ${OUT}; }
${RANGE}:theme::before { background: linear-gradient(90deg, var(--slider-track-rest) ${place("var(--synth-low)")}, #0000 0 ${place("var(--synth-high)")}, var(--slider-track-rest) 0), ${ACROSS_FILL}; }
${RANGE}:theme::after { opacity: 0; }
${onTrack(`${SLIDER}:disabled`, `background: linear-gradient(90deg, ${DULL} var(--synth-now), var(--color-bg-disabled) 0);`)}
${RANGE}[data-disabled]:theme::before { background: linear-gradient(90deg, var(--color-bg-disabled) ${place("var(--synth-low)")}, ${DULL} 0 ${place("var(--synth-high)")}, var(--color-bg-disabled) 0); }
${onGrip(OFF, `background: var(--color-fg-disabled); ${rings(2, "#0000", 0)}`)}

/* ── 진행률 ── 노을이 값만큼 드러나고, 앞 끝에 주황 선이 선다. 값을 모를 때는 노을은 그대로 있고 세로살의 굵기만 물결친다. */
${PROGRESS}:theme { position: relative; height: 12px; overflow: hidden; background: var(--color-bg-muted); box-shadow: inset 0 0 0 1px var(--color-border-subtle); }
${PROGRESS}[data-size="small"]:theme { height: 6px; }
${PROGRESS}:not([data-indeterminate]) > ${ui("progress-bar")}:theme { width: 100% !important; border-radius: inherit; background: linear-gradient(90deg, #0000 calc(var(--synth-late) * 100% - 3px), ${CORAL} 0), ${ACROSS_FILL}; --synth-late: var(--progress-value); clip-path: inset(0 calc(100% - var(--synth-late) * 100%) 0 0); transition: --synth-late ${t(700)} ${OUT}; }
${PROGRESS}[data-indeterminate] > ${ui("progress-bar")}:theme { opacity: 0; }
${PROGRESS}[data-indeterminate]:theme::after { content: ""; position: absolute; inset: 0; background: ${ACROSS_FILL}; mask: var(--synth-wave) 0 0 / ${WAVE.width}px ${WAVE.frames * 100}% repeat-x; animation: synth-wave ${t(2300)} steps(${WAVE.frames}, jump-none) infinite; }
${PROGRESS}:theme > ${ui("progress-bar")}:dir(rtl), ${PROGRESS}[data-indeterminate]:dir(rtl):theme::after { scale: -1 1; }

/* ── 음량 ── 칸마다 살 넷이 있다. 꺼지면 실선으로 닫히고, 켜지면 굵어지며 한 번 번쩍인다. */
${ui("level-meter")}:theme { height: 20px; gap: 3px; }
${METER}:theme { --synth-on: color-mix(in oklch, #ffab3d calc(100% * var(--segment-index) / (var(--segment-count) * .75)), ${VIOLET}); border-radius: 0; --synth-thick: 1px; background: ${lines("var(--color-border-default)")}; transition: --synth-thick ${t(260)} ${OUT}; }
${METER}[data-tone="warning"]:theme { --synth-on: var(--synth-warn); }
${METER}[data-tone="danger"]:theme { --synth-on: var(--color-border-danger); }
${METER}[data-lit]:theme { --synth-thick: 4px; background: ${lines("var(--synth-on)")}; transition: --synth-thick ${t(90)}; animation: synth-flash ${t(320)} ease-out; }`;

export const FIELD_KEYFRAMES = `
${["a", "b"].map((name) => `@keyframes synth-step-${name} { from { --synth-open: .2; translate: 0 calc(var(--step-direction, 1) * 12px); } from, 99.9% { --synth-moving: ; } to { --synth-open: 1; } }`).join("\n")}
@keyframes synth-wave { from { mask-position: 0 0; } to { mask-position: 0 100%; } }
@keyframes synth-flash { from { filter: brightness(1.7); } }`;
