import { GROUND_INSIDE } from "@/themes/ground";

import { FACES, turned } from "./ink";
import { FAINT, flat, glow, GROUND, HOLLOW_BADGES, image, INK, layers, ON, OUT, passing, ROW, shine, SHINE_EASE, solid, stripes, t, TAIL, ui, type Layer } from "./parts";

/** 누르는 것. 누른 자리에서 꼬리빛이 양쪽으로 갈라져 나가고, 올리면 바닥에 얕은 꼬리빛이 커서를 따라온다. */

const SOFT = ':is([data-variant="secondary"], [data-variant="tertiary"])';
const BUTTONS = ui("button", "icon-button");
const HOLLOW = `:is(${BUTTONS}[data-appearance="outlined"], ${BUTTONS}[data-appearance="filled"]${SOFT}, ${ui("toggle-button", "speed-dial-action", "picker-navigation")})`;
const FULL = `:is(${BUTTONS}[data-appearance="filled"][data-variant="primary"], ${ui("speed-dial-trigger")}, ${ui("toggle-button")}[data-pressed])`;
const DANGER = `${BUTTONS}[data-appearance="filled"][data-variant="danger"]`;
const WARNED = `${BUTTONS}[data-appearance="outlined"][data-variant="danger"]`;
const PRESSABLE = `:is(${HOLLOW}, ${FULL})`;
const CLEAR = `${BUTTONS}[data-appearance="transparent"]`;
const ICON = `${ui("icon-button")}[data-appearance="transparent"]`;
const BELOW = "50% calc(100% - 2px)";
const UNDERLINED = `${ui("button")}:is([data-appearance="transparent"], [data-appearance="link"])`;
const CHIP = `${ui("chip")}[data-selectable]`;
const CRUMB = `${ui("breadcrumbs-item")}:not([data-current])`;
const SMALL = `:is(${ui("button", "icon-button", "toggle-button")}:is([data-size="small"], [data-size="mini"]), ${ui("chip", "picker-navigation", "segmented-control-option")})`;
export const ROWS = ui("menu-item", "select-option", "suggestion-option", "command-palette-item", "side-nav-item", "tree-view-item", "search-box-option");
export const PICKED = ":is([data-active], [data-current], [data-selected])";
/** 커서나 키보드로 짚는 줄. 셀렉트와 자동완성은 컴포넌트가 `active`로 알린다. */
const TOUCHED = `${ui("menu-item", "side-nav-item", "tree-view-item", "search-box-option")}${ON}:is(:hover, :focus-visible)`;

const OFF = ':is(:disabled, [aria-disabled="true"], [data-disabled])';
/** 끈 줄에 놓인 글과 아이콘. */
export const FADED = ["icon-primary", "icon-secondary", "icon-tertiary", "fg-default", "fg-muted", "fg-subtle", "error-fg"].map((name) => `--color-${name}: ${FAINT};`).join(" ");
const BOTH = `:is(${ui("select-option")}[data-selected][data-active], ${ui("search-box-option")}[data-selected]:hover)${ON}`;
const MARKED = `:is(${ui("side-nav-item")}[data-current], ${ui("tree-view-item", "search-box-option", "select-option")}[data-selected])${ON}`;

/** 잉크로 찬 줄과 버튼. 글자는 스스로 바탕색으로 바꾸고, 안에 놓은 배지와 점은 두 색을 바꿔 받아 묻히지 않는다. */
const INKED = `:is(${[
  `${ROWS}${ON}${PICKED}`, TOUCHED, `${FULL}${ON}`, `${DANGER}${ON}`, `${CHIP}[data-selected]${ON}`, `${ui("chip")}[data-color="primary"]:not([data-selectable], [data-disabled])`,
  `:is(${CLEAR}, ${BUTTONS}[data-appearance="link"])${ON}:is(:hover, :active)`, `${ui("tabs-tab")}[data-selected]${ON}`, `:checked:enabled ~ ${ui("segmented-control-option")}`,
  `${ui("badge")}[data-variant="fill"]:not(${HOLLOW_BADGES.map((color) => `[data-color="${color}"]`).join(", ")})`,
].join(", ")})`;
/** 잉크로 채운 것은 한 겹마다 두 색이 번갈아 바뀐다. 네 겹까지 세고, 채운 면 안에서 테마를 새로 켠 자리는 바깥의 겹까지 센다. 겹이 늘 때마다 특이도가 커져 가장 깊은 규칙이 이긴다. */
const NESTED = [1, 2, 3, 4].map((depth) => {
  const [ink, ground] = depth % 2 ? (["b", "a"] as const) : (["a", "b"] as const);
  const around = Array.from({ length: depth }, () => `:is(${FACES}, :where(${INKED}))`).join(" ");
  return `${around}:theme ${GROUND_INSIDE} { ${turned(ink, ground)} }
${around} ${FACES}:theme { background-color: var(--akira-${ink}); color: var(--akira-${ground}); }`;
}).join("\n");

const N = "var(--akira-n)";
const PLACE = `(var(--press-x, 50%) - ${TAIL} / 2)`;
const [RIGHTWARD, LEFTWARD] = [`calc(${N} * (100% + ${TAIL}) + (1 - ${N}) * ${PLACE}) 0`, `calc((1 - ${N}) * ${PLACE} - ${N} * ${TAIL}) 0`];
/**
 * 움직이는 동안에만 글자를 비우고 배경으로 그린다. 다 움직이면 제 글자로 돌아와, 앱이 넣은 이모지와 제 바탕이 있는 글이 제 모습으로 남는다.
 * `end`는 다 움직였을 때의 n이다. 빛이 글자를 벗어난 끝자락부터 멈춘 것으로 본다. 색을 바꾸는 순간의 첫 장면은 n이 반대쪽 끝이라, 그때 제 글자로 돌아오면 면에 묻힌다.
 */
const STOPPED = "var(--akira-stopped)";
const stopped = (end: 0 | 1) => `--akira-stopped: clamp(0, (${end ? `${N} - .98` : `.02 - ${N}`}) * 1000, 1);`;
const OWN_TEXT = `-webkit-text-fill-color: color-mix(in srgb, currentColor calc(${STOPPED} * 100%), transparent);`;
/** 글자로 자른 층의 크기. 멈추면 0이 되어 제 글자 밑에 겹쳐 그리지 않는다. */
const moving = (size: string) => `calc(${size} * (1 - ${STOPPED}))`;
/** 글자를 배경으로 그리지 않고 면만 칠한다. */
const plain = (under: Layer[]) => `-webkit-text-fill-color: currentColor; ${layers(under)}`;
/** n이 1이면 꼬리빛이 모두 밖에 있다. 글자와 면을 같은 그림으로 잘라 어긋나지 않는다. */
function pressed(light: "ink" | "ground", rest: "ink" | "ground", isPlain: boolean) {
  const tails = (color: "ink" | "ground", clip?: "text"): Layer[] =>
    [["back", RIGHTWARD], ["tail", LEFTWARD]].map(([name = "", position = ""]) => ({ image: image(name, color), size: `${clip ? moving(TAIL) : TAIL} ${ROW}`, position, repeat: "repeat-y", clip }));
  const under = [...tails(light), ...glow(light)];
  if (isPlain) return plain(under);
  return `--track-pointer: 1; --akira-n: 1; --akira-h: 0; ${stopped(1)} ${OWN_TEXT} color: ${light === "ink" ? INK : GROUND}; background-color: ${rest === "ink" ? INK : GROUND};
  ${layers([...tails(rest, "text"), { image: flat(light === "ink" ? INK : GROUND), size: `${moving("100%")} 100%`, position: "0 0", clip: "text" }, ...under])} transition: ${SHINE_EASE};`;
}
/** 왼쪽에서 차오르며, 지나간 곳만 글자가 뒤집힌다. */
function filled(isPlain: boolean, under: Layer[] = [], ground = GROUND) {
  const [head, body] = [`${passing(N, TAIL)} 0`, (color: string) => solid(N, TAIL, color)];
  const face = { size: "100% 100%", position: "0 0" };
  const letters = { size: `${moving("100%")} 100%`, position: "0 0", clip: "text" } as const;
  const fill: Layer[] = [...under, { image: image("tail"), size: `${TAIL} ${ROW}`, position: head, repeat: "repeat-y" }, { ...face, image: body(INK) }];
  if (isPlain) return plain(fill);
  return `--akira-n: 0; ${stopped(0)} ${OWN_TEXT} background-color: ${ground};
  ${layers([
    { image: image("tail", "ground"), size: `${moving(TAIL)} ${ROW}`, position: head, repeat: "repeat-y", clip: "text" },
    { ...letters, image: body(GROUND) },
    { ...letters, image: flat(INK) },
    ...fill,
  ])}`;
}

/** 글자까지 배경으로 그려, 지나가는 빛과 면을 따라 뒤집히는 것. */
const painted = (isPlain: boolean) => `
${HOLLOW}${ON}:theme { ${pressed("ink", "ground", isPlain)} }
${FULL}${ON}:theme { ${pressed("ground", "ink", isPlain)} }
${CHIP}${ON}:theme { ${filled(isPlain, glow("ink"))} }
${CHIP}[data-selected]${ON}:theme { ${filled(isPlain, glow("ground"))} }
${ROWS}${ON}:theme { ${filled(isPlain, [], "transparent")} }`;

export const PRESS = `${painted(false)}
/* Firefox는 글자로 자른 배경과 자르지 않은 배경을 한 요소에 겹치면 글자를 덮어 버린다. 글자는 바로 뒤집고 면만 움직인다. */
@supports (-moz-appearance: none) {${painted(true)}
}
@media (hover: hover) { :is(${PRESSABLE}, ${DANGER}, ${CHIP})${ON}:hover:theme { --akira-h: 1; } }
/* 작은 것에서는 글자에 닿지 않게 더 낮게 깔린다. */
${SMALL}:theme { --akira-sink: 4px; }
${PRESSABLE}${ON}:active:theme { translate: 0 1px; }

${CLEAR}${ON}:theme { border-color: transparent; background: none; color: ${INK}; }
/* 종류는 밑줄로 가른다. 글자가 없는 아이콘 버튼은 아이콘 밑의 짧은 줄로 가른다. */
${UNDERLINED}${ON}:theme { text-decoration: underline 2px; text-underline-offset: 5px; }
${UNDERLINED}[data-variant="secondary"]${ON}:theme { text-decoration-thickness: 1px; }
${UNDERLINED}[data-variant="tertiary"]${ON}:theme { text-decoration-style: dotted; }
${UNDERLINED}[data-variant="danger"]${ON}:theme { text-decoration: underline double 1px; text-underline-offset: 4px; }
${ICON}[data-variant="primary"]${ON}:theme { background: ${flat(INK)} ${BELOW} / 15px 2px no-repeat; }
${ICON}[data-variant="tertiary"]${ON}:theme { background: repeating-linear-gradient(90deg, ${INK} 0 3px, transparent 3px 6px) ${BELOW} / 15px 3px no-repeat; }
${ICON}[data-variant="danger"]${ON}:theme { background: ${stripes(2, INK, "transparent")} ${BELOW} / 18px 4px no-repeat; }
:is(${CLEAR}, ${BUTTONS}[data-appearance="link"])${ON}:is(:hover, :active):theme { background: ${INK}; color: ${GROUND}; }
${UNDERLINED}:not([data-variant="danger"])${ON}:is(:hover, :active):theme { text-decoration: none; }
${ICON}[data-variant="danger"]${ON}:is(:hover, :active):theme { background: ${stripes(2, GROUND, INK)} ${BELOW} / 18px 4px no-repeat, ${INK}; }
${CLEAR}${ON}:active:theme { translate: 0 1px; }
${BUTTONS}[data-appearance="link"]${ON}:active:theme { box-shadow: 0 0 0 3px ${INK}; }
${CRUMB}:theme { text-decoration: underline 1px; text-underline-offset: 4px; }
@media (hover: hover) {
  ${CRUMB}:hover:theme { background: ${INK}; color: ${GROUND}; }
  ${ui("info-tooltip")}:hover:theme { --color-fg-on-primary: ${INK}; background: ${GROUND}; box-shadow: 0 0 0 2px ${INK}; }
  ${ui("accordion-trigger")}${ON}:hover:theme { text-decoration: underline 2px; text-underline-offset: 4px; }
}

/* 빗금의 자리는 꺼지거나 잠시 막혀도 남긴다. 폭이 바뀌면 옆 버튼이 밀려 잘못 눌린다. */
${ui("button")}[data-appearance="filled"][data-variant="danger"]:theme { --akira-edge: 16px; padding-inline: 30px; }
${ui("button")}[data-appearance="filled"][data-variant="danger"][data-size="medium"]:theme { --akira-edge: 13px; padding-inline: 24px; }
${ui("button")}[data-appearance="filled"][data-variant="danger"]:is([data-size="small"], [data-size="mini"]):theme { --akira-edge: 8px; padding-inline: 17px; }
/* 위험한 버튼은 양 끝에 빗금을 찬다. 누르면 빗금이 흐른다. */
${DANGER}${ON}:theme { --track-pointer: 1; --akira-h: 0; image-rendering: pixelated; transition: ${SHINE_EASE}; color: ${GROUND};
  background: ${shine("ground")}, linear-gradient(90deg, transparent var(--akira-edge), ${INK} 0 calc(100% - var(--akira-edge)), transparent 0) border-box, ${stripes()} var(--akira-belt) 0 / calc(100% + 60px) 100% border-box; }
${ui("icon-button")}[data-appearance="filled"][data-variant="danger"]${ON}:theme { background: ${shine("ground")}, ${flat(INK)} center / 62% 62% no-repeat, ${stripes()} border-box; }
${DANGER}${ON}:active:theme { box-shadow: inset 0 0 0 2px ${INK}, inset 0 0 0 4px ${GROUND}; }
${WARNED}${ON}:theme { position: relative; border-color: transparent; }
${WARNED}${ON}:theme::after { content: ""; position: absolute; inset: -2px; padding: 4px; border-radius: inherit; pointer-events: none; background: ${stripes(4)}; mask: ${flat("#000")} content-box exclude, ${flat("#000")}; }
${WARNED}:focus-visible:theme { --tw-ring-shadow: 0 0 #0000; outline: 2px solid ${INK}; outline-offset: 3px; }

${CHIP}${ON}:theme { --track-pointer: 1; --akira-h: 0; }
${CHIP}[data-selected]${ON}:theme { --akira-n: 1; ${stopped(1)} color: ${GROUND}; }

/* 짚은 줄은 바로 차고, 떠난 줄은 왼쪽으로 빨려 나간다. */
${ROWS}${ON}:theme { color: ${INK}; }
:is(${ROWS}${ON}${PICKED}, ${TOUCHED}):theme { --akira-n: 1; ${stopped(1)} color: ${GROUND}; }

/* 짚은 줄도 꽉 차므로, 지금 줄과 고른 줄은 앞에 바탕색 줄을 하나 더 긋는다. 고른 옵션을 짚으면 안쪽에 선을 두른다. */
${MARKED}:theme { box-shadow: inset 3px 0 0 ${INK}, inset 6px 0 0 ${GROUND}; }
${MARKED}:theme:dir(rtl) { box-shadow: inset -3px 0 0 ${INK}, inset -6px 0 0 ${GROUND}; }

${BOTH}:theme { box-shadow: inset 0 0 0 3px ${INK}, inset 0 0 0 5px ${GROUND}, inset 8px 0 0 ${GROUND}; }
${BOTH}:theme:dir(rtl) { box-shadow: inset 0 0 0 3px ${INK}, inset 0 0 0 5px ${GROUND}, inset -8px 0 0 ${GROUND}; }
/* 안쪽 메뉴를 열어 둔 줄. 커서가 안쪽으로 옮겨 가도 어디서 열렸는지 남는다. */
${ui("menu-item")}[aria-expanded="true"]${ON}:theme { box-shadow: inset 0 0 0 2px ${INK}; }
/* 옵션의 초점은 브라우저의 기본 선이라 두 색이 아닌 색이 섞인다. */
${ui("select-option")}:focus-visible:theme { outline: 2px solid ${INK}; outline-offset: -2px; }
${ui("select-option")}${PICKED}${ON}:focus-visible:theme { outline-color: ${GROUND}; outline-offset: -5px; }
/* 끈 줄은 짚어도 잉크로 차지 않으므로 글과 아이콘을 바탕색으로 바꾸지 않는다. */
${ROWS}${OFF}:theme { ${FADED} }

/* 잉크로 찬 것의 초점은 바깥에 한 겹을 두르고, 이어 붙은 줄은 안쪽에 바탕색으로 두른다. */
:is(${CHIP}:has(> button:first-child:focus-visible), ${ui("toggle-button")}[data-pressed]:focus-visible, ${ui("card")}:has(${ui("card-title")} :focus-visible)):theme { outline: 2px solid ${INK}; outline-offset: 2px; }
${ui("card")}[data-selected]:has(${ui("card-title")} :focus-visible):theme { outline-offset: 5px; }
${ui("card")}[data-variant="filled"][data-selected]:has(${ui("card-title")} :focus-visible):theme { outline-offset: 8px; }
:is(${CHIP} > button:first-child, ${ui("toggle-button")}[data-pressed]):focus-visible:theme, ${ui("card-title")}:theme :focus-visible::after { --tw-ring-shadow: 0 0 #0000; }
:is(:focus-visible > ${ui("tree-view-item")}[data-selected], ${ui("side-nav-item")}:focus-visible, ${ui("tabs-tab")}[data-selected]:focus-visible, ${ui("pagination-button")}[data-current]:focus-visible):theme { --tw-ring-shadow: 0 0 #0000; outline: 2px solid ${GROUND}; outline-offset: -5px; }

/* 움직이는 동안에도 제 바탕이 있는 것은 제 글자색으로 그린다. 버튼에서는 빛이 잠깐 지나갈 뿐이라, 앱이 넣은 것도 모두 그렇게 둔다. */
:is(${PRESSABLE} > *, :is(${CHIP}, ${ROWS}) :is(${ui("kbd-key", "badge", "avatar")}, [data-select-option-action])):theme { -webkit-text-fill-color: currentColor; }
${NESTED}
:is(${PRESSABLE}, ${CLEAR}, ${DANGER}):is([data-pending], [data-loading]):theme { color: ${FAINT}; }`;

export const PRESS_MOTION = `
${CHIP}${ON}:theme { transition: --akira-n ${t(320)} ${OUT}, ${SHINE_EASE}; }
${CHIP}[data-selected]${ON}:theme { transition: --akira-n ${t(420)} ${OUT}, ${SHINE_EASE}; }
${ROWS}${ON}:theme { transition: --akira-n ${t(300)} ${OUT}; }
:is(${ROWS}${ON}${PICKED}, ${TOUCHED}):theme { transition: --akira-n 0s; }
${["a", "b"].map((turn) => `${PRESSABLE}${ON}[data-press="${turn}"]:theme { animation: akira-press-${turn} ${t(620)} cubic-bezier(.25, .6, .4, 1); }
${DANGER}${ON}[data-press="${turn}"]:theme { animation: akira-belt-${turn} ${t(620)} ${OUT}; }`).join("\n")}`;

/** 같은 버튼을 이어 눌러도 다시 돌게 이름을 둘씩 둔다. 띠는 빗금 네 줄만큼 흘러 처음과 이어진다. */
export const PRESS_KEYFRAMES = ["a", "b"].map((turn) => `@keyframes akira-press-${turn} { from { --akira-n: 0; } to { --akira-n: 1; } } @keyframes akira-belt-${turn} { to { --akira-belt: 56.568px; } }`).join("\n");
