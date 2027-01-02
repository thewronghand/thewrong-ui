import { any, cells, fillLayers, fillRight, fillUp, HOLD, image, LAYER, NEAR, PALE, SPECK, still, TILE, ui } from "./motion";

/** 고르는 것과 값을 끄는 것. 켤 때는 앞선 색(lead)이 먼저 차고 채움(fill)이 뒤따르며, 끌 때는 채움이 먼저 빠진다. */

const BOX = any("checkbox", "checkbox-group-box");
/** 모두 이름표 하나의 특이도로 맞춘다. 아래에서 부품마다 덮어쓴다. */
const CHIP = `${ui("chip")}:where([data-selectable])`;
const FILLS = `:is(${BOX}, ${ui("radio")}, ${ui("toggle-button")}, ${CHIP})`;
const ON = `:is(:checked ~ :is(${BOX}, ${ui("radio")}), ${ui("checkbox-group-box")}[data-indeterminate], ${ui("toggle-button")}[data-pressed], ${ui("chip")}[data-selected])`;
/** 이미 켠 것은 ON이 이기도록 특이도가 낮다. */
const PRESSED = `:is(:where(:enabled:active) ~ :is(${BOX}, ${ui("radio")}), ${ui("toggle-button")}:where(:enabled:active), ${ui("chip")}:where(:has(> button[aria-pressed]:enabled:active)))`;
const TRACKS = any("switch", "switch-thumb");
const GLIDERS = any("tabs-list", "segmented-control");
const RANGE = ui("range-slider");
const both = (selector: string) => `${selector}::before, ${selector}::after`;

/** 손잡이의 가운데가 놓이는 자리. */
const at = (value: string) => `calc(4px + (100% - 8px) * ${value})`;
const gap = (a: string, b: string) => `max(${a} - ${b}, ${b} - ${a})`;
/** 채움이 손잡이를 따라잡는 동안에만 끝이 여섯 칸 안쪽까지 흩어진다. */
const chased = (now: string, late: string) => `round(up, max(min(${now}, ${late}), max(${now}, ${late}) + ${cells(6)} - 2 * ${gap(now, late)}), ${cells(1)})`;
const [NOW, LATE] = ["var(--dither-now)", "var(--dither-late)"];
const CHASING = fillLayers("var(--dither-w)", "var(--slider-track-filled, var(--color-primary-indicator))", 2);
const TRACK = `background-color: var(--dither-rest); background-repeat: no-repeat;
  background-image: linear-gradient(var(--dither-rest) 0 0), ${CHASING.image}, linear-gradient(color-mix(in srgb, var(--slider-track-filled, var(--color-primary-indicator)) 28%, transparent) 0 0);
  background-position: 100% 0, ${CHASING.position}, 0 0;
  background-size: calc(100% - max(${NOW}, ${LATE})) 100%, ${CHASING.size}, max(${NOW}, ${LATE}) 100%;`;
const HALO = "box-shadow: 0 0 0 2px var(--color-bg-surface);";

const DOT = (size: string, ...corners: string[]) => corners.map((corner) => `linear-gradient(#000 0 0) ${corner} / ${size} ${size} no-repeat`).join(", ");

export const PICK = `
${FILLS}:theme {
  --dither-lead: 0; --dither-fill: 0; --dither-tone: var(--color-primary); --dither-ahead: ${NEAR};
  ${HOLD} background-size: 0 0; transition: none;
}
:is(${ui("radio")}, ${ui("toggle-button")}, ${CHIP}):theme { --dither-tone: var(--color-primary-subtle); --dither-ahead: ${PALE}; }
:is(:enabled ~ :is(${BOX}, ${ui("radio")}), ${ui("toggle-button")}:enabled, ${CHIP}:not([data-disabled])):theme { background-color: var(--color-bg-surface); }
${both(`${FILLS}:theme`)} { ${LAYER} ${SPECK} background-image: inherit; background-color: var(--dither-ahead); mask: ${fillUp("var(--dither-lead)")}; }
${FILLS}:theme::after { background: var(--dither-tone); mask: ${fillUp("var(--dither-fill)")}; }
/* 꺼진 것의 윤곽은 라디오처럼 어느 면에서도 3:1이 넘는 회색이다. */
:enabled:not(:checked) ~ ${BOX}:not([data-invalid], [data-indeterminate]):theme { border-color: var(--color-icon-secondary); }
${PRESSED}:theme { --dither-lead: 0.45; }
${ON}:theme { --dither-lead: 1; --dither-fill: 1; }
:is(:enabled:hover ~ ${BOX}:not([data-invalid]), ${ui("toggle-button")}:enabled:hover, ${CHIP}:not([data-disabled]):hover):theme { border-color: var(--color-primary-indicator); }
/* 켠 칩과 토글은 올리면 면이 조금 짙어진다. 포커스의 줄은 채움 위에 그려지도록 바깥선으로 긋는다. */
:is(${ui("toggle-button")}[data-pressed]:enabled:hover, ${ui("chip")}[data-selected]:not([data-disabled]):hover):theme::after { background: color-mix(in oklab, currentColor 10%, var(--dither-tone)); }
:is(${ui("toggle-button")}:focus-visible, ${ui("chip")}:has(> button:focus-visible)):theme { outline: 2px solid var(--color-focus-primary); outline-offset: -2px; }
${ui("checkbox")}[data-variant="lineTransparent"]:theme { --dither-tone: var(--color-bg-surface); }
${ui("checkbox")}:is([data-color="secondary"], [data-color="neutral"]):not([data-variant="lineTransparent"]):theme { --dither-tone: var(--color-neutral-fill); --dither-ahead: color-mix(in srgb, var(--color-neutral-fill) 58%, transparent); }
${["success", "warning", "error", "info"].map((color) => `${ui("chip")}[data-color="${color}"]:theme { --dither-tone: var(--color-${color}-subtle); --dither-ahead: color-mix(in srgb, var(--color-${color}) 14%, transparent); }`).join("\n")}
:disabled ~ ${ui("checkbox-group-box")}:theme { --dither-tone: var(--color-border-default); }
:is(:disabled ~ ${ui("radio")}, ${ui("toggle-button")}:disabled):theme { --dither-tone: var(--color-bg-disabled); --dither-ahead: var(--color-bg-disabled); }
${BOX}:theme > svg { scale: 1; opacity: 1; transition: none; clip-path: inset(0 round(down, calc(100% * (1 - var(--dither-fill))), 1px) 0 0); }

/* 라디오: 넓은 칸은 온 면에서 칸이 하나씩 켜지고, 네모 점은 네 칸이 엇갈려 켜진다. */
${ui("radio")}:theme { --dither-ahead: var(--color-primary-subtle); }
${ui("radio")}:theme::before { mask: ${still("var(--dither-lead)")}; }
${ui("radio")}:theme::after { mask: ${still("var(--dither-fill)")}; }
${ui("radio-indicator")}:theme { position: relative; }
${ui("radio-dot")}:theme {
  --dither-one: round(min(var(--dither-fill) * 2, 1) * 4px, 4px); --dither-two: round(max(var(--dither-fill) * 2 - 1, 0) * 4px, 4px);
  position: absolute; inset: 4px; width: 8px; height: 8px; scale: 1; transition: none;
  mask: ${DOT("var(--dither-one)", "0 100%", "100% 0")}, ${DOT("var(--dither-two)", "0 0", "100% 100%")};
}

/* ── 스위치: 손잡이는 앞이 먼저 가고 뒤가 따라붙는다. 지나간 자리에 색이 남았다가 채워진다. 라이트의 꺼진 트랙은 짙은 회색이라 앞선 칸을 그보다 밝게 한다. ── */
${TRACKS}:theme { --dither-lead: 0; --dither-fill: 0; --dither-knob: 16px; --dither-go: 20px; transition: none; }
:checked ~ ${TRACKS}:theme { --dither-lead: 1; --dither-fill: 1; }
${ui("switch")}:theme { background-size: 0 0; }
${ui("switch-thumb")}[data-size="small"]:theme { --dither-knob: 12px; --dither-go: 16px; }
:enabled ~ ${ui("switch")}:theme { overflow: clip; background-color: light-dark(color-mix(in oklab, var(--color-icon-secondary) 84%, var(--color-bg-surface)), color-mix(in oklab, var(--color-icon-secondary) 66%, var(--color-bg-surface))); }
${both(`:enabled ~ ${ui("switch")}:theme`)} { content: ""; position: absolute; inset: 0; ${SPECK} background-image: inherit; background-color: light-dark(color-mix(in oklab, var(--color-primary) 38%, #fff), ${NEAR}); mask: ${fillRight("var(--dither-lead)", "right", 10)}; }
:enabled ~ ${ui("switch")}:theme::after { background: var(--color-primary); mask: ${fillRight("var(--dither-fill)", "right", 10)}; }
${ui("switch-thumb")}:theme {
  top: 4px; left: calc(4px + round(min(var(--dither-lead), var(--dither-fill)) * var(--dither-go), ${cells(1)})); translate: none; box-shadow: none;
  width: calc(var(--dither-knob) + round(${gap("var(--dither-lead)", "var(--dither-fill)")} * var(--dither-go), ${cells(1)})); height: var(--dither-knob);
}

/* ── 자리를 옮기는 표시: 앞선 자리와 뒤따르는 자리 사이를 색 칸으로 잇는다. ── */
${GLIDERS}:theme {
  --dither-lead-start: var(--glide-start); --dither-lead-end: var(--glide-end); --dither-fill-start: var(--glide-start); --dither-fill-end: var(--glide-end);
  --dither-gap: max(${gap("var(--dither-lead-start)", "var(--dither-fill-start)")}, ${gap("var(--dither-lead-end)", "var(--dither-fill-end)")});
  isolation: isolate; background-size: 0 0; transition: none;
}
${both(`${GLIDERS}:theme`)} { content: ""; position: absolute; z-index: -1; pointer-events: none; opacity: var(--glide-on, 0); }
${GLIDERS}:theme::before {
  left: round(min(var(--dither-lead-start), var(--dither-fill-start)), ${cells(1)}); width: round(max(var(--dither-lead-end), var(--dither-fill-end)) - min(var(--dither-lead-start), var(--dither-fill-start)), ${cells(1)});
  ${SPECK} background-image: inherit; background-color: ${NEAR};
}
${GLIDERS}:theme::after { left: var(--dither-fill-start); width: calc(var(--dither-fill-end) - var(--dither-fill-start)); }
/* 탭: 지나가는 동안에만 줄 위로 색 칸이 솟는다. */
${ui("tabs-tab")}:theme { border-color: transparent; }
${ui("tabs-list")}:theme::before { bottom: 0; height: ${cells(6)}; mask: ${image("fill-up")} 0 100% / 100% round(up, min(var(--dither-gap) * 0.3, ${cells(7)}), ${cells(1)}) no-repeat; }
${ui("tabs-list")}:theme::after { bottom: 0; height: ${cells(1)}; background: var(--color-primary-indicator); }
/* 나눈 버튼: 고른 칸의 면이 옮겨 간다. */
${ui("segmented-control")}:theme > ${ui("segmented-control-indicator")} { visibility: hidden; }
${ui("segmented-control")}:theme::before { top: 4px; bottom: 4px; background: ${PALE}; mask: ${image("fade-8")} 0 0 / ${TILE}; image-rendering: pixelated; opacity: min(var(--glide-on, 0), calc(var(--dither-gap) / 1px)); }
${ui("segmented-control")}:theme::after { top: 4px; bottom: 4px; background: var(--color-primary-subtle); }

/* ── 별점 ── */
${ui("rating")}:theme { --dither-fill: var(--rating-value); transition: none; }
${ui("rating")}:theme label { scale: 1; }
/* 빈 별은 어느 면에서도, 채운 별은 밝은 면에서도 윤곽이 남는다. */
${ui("rating-star")}:theme > :first-child { color: var(--color-icon-secondary); }
${ui("rating-star-fill")}:theme svg { stroke: light-dark(color-mix(in oklab, currentColor 80%, #000), currentColor); }
${ui("rating-star-fill")}:theme { width: 100% !important; mask: ${fillRight("clamp(0, var(--dither-fill) - var(--rating-index), 1)")}; }
${ui("rating-star-fill")}:theme:dir(rtl) { scale: -1 1; }

/* ── 슬라이더: 끄는 동안 손잡이와 채움 사이에 색이 남고, 멈추면 채워진다. ── */
:is(${ui("slider")}, ${RANGE}):theme { --dither-rest: var(--slider-track-rest, var(--color-bg-muted)); transition: none; }
${ui("slider")}:theme { --dither-fill: var(--slider-value); --dither-now: ${at("var(--slider-value)")}; --dither-late: ${at("var(--dither-fill)")}; --dither-w: ${chased(NOW, LATE)}; }
${ui("slider")}:theme::-webkit-slider-runnable-track { ${TRACK} }
${ui("slider")}:theme::-moz-range-track { ${TRACK} }
:is(${ui("slider")}, ${RANGE} > input):theme:not(:disabled)::-webkit-slider-thumb { ${HALO} }
:is(${ui("slider")}, ${RANGE} > input):theme:not(:disabled)::-moz-range-thumb { ${HALO} }
:is(${ui("slider")}, ${RANGE}:not([data-by-pointer]) > input):theme:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 2px var(--color-bg-surface), 0 0 0 4px var(--color-focus-primary); }
:is(${ui("slider")}, ${RANGE}:not([data-by-pointer]) > input):theme:focus-visible::-moz-range-thumb { box-shadow: 0 0 0 2px var(--color-bg-surface), 0 0 0 4px var(--color-focus-primary); }
/* 두 손잡이 모두 바가 뒤늦게 따라온다. 무늬를 트랙에 붙여 그려 칸은 제자리에 있고, 손잡이 쪽 끝만 흩어진다. */
${RANGE}:theme { --dither-lead: var(--range-start); --dither-fill: var(--range-end); }
${both(`${RANGE}:theme`)} {
  --dither-s: ${at("var(--range-start)")}; --dither-sl: ${at("var(--dither-lead)")}; --dither-e: ${at("var(--range-end)")}; --dither-el: ${at("var(--dither-fill)")};
  --dither-from: min(var(--dither-s), var(--dither-sl)); --dither-to: max(var(--dither-e), var(--dither-el)); left: 0; right: 0;
}
${RANGE}:theme::before {
  background: linear-gradient(var(--dither-rest) 0 0) 0 0 / var(--dither-from) 100% no-repeat, linear-gradient(var(--dither-rest) 0 0) 100% 0 / calc(100% - var(--dither-to)) 100% no-repeat,
    linear-gradient(color-mix(in srgb, var(--slider-track-filled, var(--color-primary-indicator)) 28%, transparent) 0 0), var(--dither-rest);
}
${RANGE}:theme::after {
  clip-path: inset(0 calc(100% - var(--dither-to)) 0 var(--dither-from)); background: var(--slider-track-filled, var(--color-primary-indicator)); mask-repeat: no-repeat; mask-composite: intersect;
  mask-image: ${image("fill-right")}, ${image("fill-left")}; mask-position: 0 0, 100% 0;
  mask-size: ${chased("var(--dither-e)", "var(--dither-el)")} 100%,
    round(up, calc(100% - min(max(var(--dither-s), var(--dither-sl)), min(var(--dither-s), var(--dither-sl)) - ${cells(6)} + 2 * ${gap("var(--dither-s)", "var(--dither-sl)")})), ${cells(1)}) 100%;
}`;

const SLOW_FILL = "cubic-bezier(0.3, 0.2, 0.3, 1)";
/** 앞선 칸이 다 켜질 무렵에 채워지기 시작해, 짧은 동안에도 흩어진 칸이 보인다. */
const SWITCH_FILL = "cubic-bezier(0.5, 0.1, 0.6, 1)";
const GLIDE = ["cubic-bezier(0.3, 0, 0.3, 1)", "cubic-bezier(0.4, 0, 0.2, 1)"];
const moves = (lead: string, fill: string, ...rest: string[]) => `transition: ${[`--dither-lead ${lead}`, `--dither-fill ${fill}`, ...rest].join(", ")};`;
/** 늦게 따라오는 채움. 앱이 값을 이어서 바꾸는 동안에는 바로 간다(`use-streaming`). */
const FOLLOW = `calc(520ms * var(--slider-chase, 1)) ${SLOW_FILL}`;
const COLORS = ["border-color 160ms", "color 160ms"];

export const PICK_MOTION = `
${FILLS}:theme { ${moves("440ms linear", "200ms linear", ...COLORS)} }
${ON}:theme { ${moves("200ms linear", "460ms linear", ...COLORS)} }
/* 넓은 칸은 색이 크게 번쩍이지 않게 색 띠를 좁힌다. */
:checked ~ ${ui("radio")}:theme { ${moves("230ms linear", "330ms linear", ...COLORS)} }
${TRACKS}:theme { ${moves(`230ms ${SWITCH_FILL}`, "120ms linear", "background-color 120ms")} }
:checked ~ ${TRACKS}:theme { ${moves("120ms linear", `250ms ${SWITCH_FILL}`, "background-color 120ms")} }
${GLIDERS}[data-gliding]:theme { transition: --dither-lead-start 190ms ${GLIDE[0]}, --dither-lead-end 190ms ${GLIDE[0]}, --dither-fill-start 440ms ${GLIDE[1]}, --dither-fill-end 440ms ${GLIDE[1]}; }
${ui("rating")}:theme { transition: --dither-fill 380ms linear; }
${ui("slider")}:theme { transition: --dither-fill ${FOLLOW}; }
${RANGE}:theme { ${moves(FOLLOW, FOLLOW)} }`;
