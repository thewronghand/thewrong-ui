import { blur, dots, holes, scenes, t, ui } from "./grain";
import { BARS, OFF } from "./light";

/** 쓰는 칸과 값을 끄는 막대. 바뀐 만큼 먼저 점으로 차고 뒤따라 한 면이 된다. */

/** 이름표가 테두리에 끼는 칸은 테두리를 안쪽의 fieldset이 그린다. */
const FIELD = `:is(${ui("input", "select")}:not([data-variant="line"], [data-variant="hero"]), ${ui("textarea", "autocomplete", "tag-input", "date-input", "number-input", "time-input", "search-box-field", "chat-composer")}):not([data-floating-label])`;
const FLOATING = "[data-ui][data-floating-label]";
const WRITING = ":is(:focus-within, :focus, [data-open])";
const NUMBER = ui("number-input");

const PROGRESS = ui("progress"), BAR = ui("progress-bar"), KNOWN = `${PROGRESS}:not([data-indeterminate])`, UNKNOWN = `${PROGRESS}[data-indeterminate]`;
/** 알갱이의 앞(head)부터 면의 끝(body)까지 차례로 같은 곳으로 간다. 줄어들 때는 모두 head를 넘지 못해 함께 줄어든다. */
const RUNNERS = ["head", "v1", "v2", "v3", "body"];
/** 두 값 사이를 채우는 점. 움직이는 동안 가장자리를 풀어 두어 해상도가 바뀌는 곳이 끊기지 않는다. */
const zone = (index: number) => {
  const from = index === BARS.length - 1 ? "body" : `v${index + 1}`, to = index === 0 ? "head" : `v${index}`;
  const at = (value: string, shift: number) => `calc(100% * min(var(--resol-${value}), var(--resol-head)) + ${shift} * var(--resol-loose))`;
  return `background: var(--resol-bar-${BARS[index]}) 0 0 / auto 100% repeat-x; mask: linear-gradient(90deg, #0000 ${at(from, -1)}, #000 ${at(from, 1)}, #000 ${at(to, -1)}, #0000 ${at(to, index === 0 ? 0 : 1)});`;
};

const SLIDER = `${ui("slider")}:not(${ui("range-slider")} > *):not(:disabled)`, RANGE = `${ui("range-slider")}:not([data-disabled])`, GRIP = ".ui-slider:not(:disabled)";
const LATE = `${t(460)} cubic-bezier(.5,0,.3,1)`;
const onGrip = (selector: string, rule: string) => ["-webkit-slider-thumb", "-moz-range-thumb"].map((name) => `${selector}:theme::${name} { ${rule} }`).join("\n");
const onTrack = (selector: string, rule: string) => ["-webkit-slider-runnable-track", "-moz-range-track"].map((name) => `${selector}:theme::${name} { ${rule} }`).join("\n");
const place = (value: string) => `calc(var(--slider-thumb-width) / 2 + (100% - var(--slider-thumb-width)) * ${value})`;
/** 채움은 지금 값과 늦게 오는 값이 겹친 곳까지이고 둘 사이가 점이다. 늘릴 때도 줄일 때도 같다. */
const RAIL = `linear-gradient(90deg, var(--resol-solid) ${place("min(var(--slider-value), var(--resol-late))")}, #0000 0), linear-gradient(90deg, #0000 ${place("max(var(--slider-value), var(--resol-late))")}, var(--resol-track) 0), ${dots(8)}`;
const RINGED = "outline: 1.5px solid var(--resol-line); outline-offset: 3px; box-shadow: none;";

const METER = ui("level-meter-segment");
const RATING = ui("rating"), STAR = ui("rating-star-fill");

export const FIELDS = `
/* 바탕을 직접 적으면 읽기 전용의 표시를 덮으므로 바탕의 토큰을 바꾼다. */
${FIELD}:theme { --color-bg-surface: var(--resol-well); border: 1.5px solid var(--color-border-subtle); box-shadow: none; caret-color: var(--resol-line); }
${ui("input", "textarea", "autocomplete", "tag-input", "date-input", "number-input", "time-input")}:not([data-disabled]):has(:where(input, textarea)[readonly]):theme { background: var(--resol-locked); }
${ui("select")}:not([data-disabled]):theme { background: var(--resol-well); }
${FIELD}[data-invalid]:theme { border-color: var(--color-border-danger); }
${FIELD}${WRITING}:not([data-disabled]):theme { border-color: var(--resol-line); }
${FIELD}[data-invalid]${WRITING}:theme { border-color: var(--color-focus-danger); outline: 1.5px solid var(--color-focus-danger) !important; outline-offset: 0; }
${FLOATING}${WRITING}:not([data-invalid]):theme > fieldset { border-color: var(--resol-line); border-width: 2px; }
${ui("number-input", "date-input", "tag-input", "autocomplete")} ${FIELD}:theme { border: 0; }

/* ── 숫자 ── 더하거나 빼면 굵은 점에서 또렷해진다. */
${NUMBER}[data-stepped="a"]:theme input { animation: resol-number-a ${t(230)} step-end; }
${NUMBER}[data-stepped="b"]:theme input { animation: resol-number-b ${t(230)} step-end; }

/* ── 진행률 ── 멈추면 면만 남는다. 값을 모를 때는 점으로 된 토막이 지나간다. */
${PROGRESS}:theme { position: relative; isolation: isolate; height: 12px; background: var(--resol-track); }
${PROGRESS}[data-size="small"]:theme { height: 6px; }
${KNOWN}:theme { ${RUNNERS.map((name) => `--resol-${name}: var(--progress-value);`).join(" ")} --resol-loose: min(9px, 40% * max(0, var(--resol-head) - var(--resol-body))); --resol-end: calc(100% * min(var(--resol-body), var(--resol-head)));
  background: linear-gradient(90deg, var(--resol-solid) var(--resol-end), var(--resol-track) var(--resol-end));
  transition: ${RUNNERS.map((name, index) => `--resol-${name} ${t(520)} cubic-bezier(${index ? ".4,.1,.3,1" : ".2,.7,.3,1"}) ${t(index * 150)}`).join(", ")}; }
${KNOWN}:theme::before, ${KNOWN}:theme::after, ${KNOWN} > ${BAR}:theme::before, ${KNOWN} > ${BAR}:theme::after { content: ""; position: absolute; inset: 0; }
${KNOWN} > ${BAR}:theme { position: absolute; inset: 0; width: 100% !important; transition: none; background: none; }
${KNOWN}:theme::before { ${zone(0)} }
${KNOWN}:theme::after { ${zone(1)} }
${KNOWN} > ${BAR}:theme::before { ${zone(2)} }
${KNOWN} > ${BAR}:theme::after { ${zone(3)} }
${KNOWN}:dir(rtl):theme { scale: -1 1; }
${UNKNOWN} > ${BAR}:theme { background: var(--resol-bar-3) 0 0 / auto 100% repeat-x; mask: linear-gradient(90deg, #0000, #000 30% 70%, #0000); }

/* ── 슬라이더 ── */
${onGrip(GRIP, "border-color: var(--resol-solid); background: var(--resol-solid);")}
${SLIDER}:theme { --resol-late: var(--slider-value); transition: --resol-late ${LATE}; }
${onTrack(SLIDER, `background: ${RAIL};`)}
@media (hover: hover) { ${onGrip(`${GRIP}:hover`, RINGED)} }
${onGrip(`${GRIP}:active`, RINGED)}
${onGrip(`${GRIP}:focus-visible:not([data-by-pointer] > *)`, RINGED)}
${RANGE}:theme { --resol-late-start: var(--range-start); --resol-late-end: var(--range-end); transition: --resol-late-start ${LATE}, --resol-late-end ${LATE}; }
${RANGE}:theme::after { background: none; }
${RANGE}:theme::before { --resol-a: ${place("min(var(--range-start), var(--resol-late-start))")}; --resol-b: ${place("max(var(--range-end), var(--resol-late-end))")}; --resol-in-a: ${place("max(var(--range-start), var(--resol-late-start))")}; --resol-in-b: ${place("min(var(--range-end), var(--resol-late-end))")};
  background: linear-gradient(90deg, var(--resol-track) var(--resol-a), #0000 0 var(--resol-in-a), var(--resol-solid) 0 max(var(--resol-in-a), var(--resol-in-b)), #0000 0 var(--resol-b), var(--resol-track) 0), ${dots(8)}; }

/* ── 음량 ── 꺼지는 칸은 바로 비워 소리를 늦지 않게 따라간다. */
${METER}:theme { position: relative; --resol-lamp: var(--resol-solid); background: var(--resol-track); transition: none; }
${METER}[data-tone="warning"]:theme { --resol-lamp: var(--color-warning); }
${METER}[data-tone="danger"]:theme { --resol-lamp: var(--color-error); }
${METER}[data-lit]:theme::before { content: ""; position: absolute; inset: 0; background: var(--resol-lamp); animation: resol-lamp ${t(220)} step-end; }

/* ── 별점 ── 별 안에서 점이 커지며 한 면이 된다. 고른 별까지 앞에서부터 차례로 켜지고, 줄이면 풀린다. */
${RATING}:theme { --resol-score: var(--rating-value); }
${RATING}:not([data-readonly], ${OFF}) ${STAR}:theme { width: 100% !important; --resol-want: clamp(0, (var(--resol-score) - var(--rating-index, 0)) * 999, 1); --resol-lit: var(--resol-want); mask: radial-gradient(circle closest-side, #000 calc(150% * var(--resol-lit)), #0000 calc(150% * var(--resol-lit) + 6%)) 0 0 / 4px 4px; transition: --resol-lit ${t(280)} ease-out calc(${t(40)} * var(--resol-want) * var(--rating-index, 0)); }`;

const NUMBERS = scenes([8, 6, 4, 3], 84, (cell) => `${blur(cell)} ${holes(cell, 96)}`, "filter: none; mask: none;");
export const FIELD_KEYFRAMES = `
@keyframes resol-number-a { ${NUMBERS} } @keyframes resol-number-b { ${NUMBERS} }
@keyframes resol-lamp { 0% { background: ${dots(6)}; ${holes(6, 70)} } 34% { background: ${dots(4)}; ${holes(4, 88)} } 67% { ${holes(3, 98)} } 99%, to { mask: none; } }`;
