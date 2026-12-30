import { INK, SHADE } from "./colors";
import { EASE, FACE, fan, FLAT, lift, MOVE, PRESS, raised, shade, time, transition, ui } from "./motion";

/** 올리면 왼쪽 위로 뜨고 누르면 바닥에 붙는 것, 고르면 내려앉는 것. */

const IS_ON = `:not(:disabled, [aria-disabled="true"], [data-disabled], [data-pending], [data-loading])`;
const RISING = transition(["--gum-lift", ...FACE]);
const BUTTON = `${ui("button", "icon-button")}:is([data-appearance="filled"], [data-appearance="outlined"])${IS_ON}`;
const BIG = `[data-ui="button"][data-variant="primary"][data-appearance="filled"][data-size="large"]${IS_ON}`;
const CHIP = `[data-ui="chip"][data-selectable]${IS_ON}`;
const ALONE = `:is(${BUTTON}, ${ui("toggle-button", "speed-dial-trigger", "chat-scroll-button")}${IS_ON})`;
const LIFTED = `:is(${ALONE}, ${CHIP})`;
/** 포인터는 바깥 버튼이 받고 안쪽의 동그라미만 뜬다. */
const DIAL = (state: string) => `[role="menuitem"]${state}${IS_ON} > [data-ui="speed-dial-action"]`;
const HELD = `:is([data-ui="file-input"][data-dragging]:not([data-disabled]), [data-ui="segmented-code-input-cell"][data-active][data-variant="box"])`;

/**
 * 뜨는 높이는 `--gum-lift` 하나가 움직이고, 버튼의 자리와 아래의 덮는 자리를 모두 거기서 계산한다. 둘을 따로 전환하면
 * 도중에 누르거나 다시 올릴 때 CSS가 한쪽의 시간만 줄여 어긋난다. 쉴 때는 `transform`을 두지 않으므로 돌아가는 것만 `transform`의 전환이 맡는다.
 */
const rise = (px: number, shadow = raised(px)) => `--gum-lift: ${px}px; transform: translate(calc(-1 * var(--gum-lift)), calc(-1 * var(--gum-lift))); ${shade(shadow)}`;
/**
 * 원래 자리와 다 떠오른 자리를 함께 덮어, 버튼이 어디에 있든 화면의 같은 넓이를 버튼으로 둔다. 모자라면 끝에서 커서를 놓쳐
 * 떨거나 짧은 클릭을 잃고, 넘치면 스크롤바가 생긴다. 1px은 선의 두께다.
 */
const cover = (px: number) => `--gum-from: calc(var(--gum-lift) - ${px + 1}px); --gum-to: calc(-1px - var(--gum-lift)); content: ""; position: absolute; z-index: -1; inset: var(--gum-from) var(--gum-to) var(--gum-to) var(--gum-from);`;
/** 칩은 안쪽 버튼이 눌리므로 버튼의 넓이를 칩에서 잰다. */
const back = (state: string) => `${ALONE}${state}:theme::after, ${CHIP}${state}:theme > button[aria-pressed]::after`;

const BOXES = ui("checkbox", "checkbox-group-box", "table-checkbox");
const LABEL_HOVER = (target: string) => `label:hover input:enabled:not(:checked, :indeterminate) + ${target}`;
const JUST_CHOSEN = "input:is(:checked, :indeterminate)";

const RANGE = `[data-ui="range-slider"]:not([data-disabled])`;
const THUMBS = ["::-webkit-slider-thumb", "::-moz-range-thumb"];
/** 모르는 가상 요소가 섞이면 규칙이 통째로 버려지므로 브라우저마다 따로 적는다. */
const thumb = (selector: string, body: string) => THUMBS.map((part) => `${selector}${part} { ${body} }`).join("\n");
const SLIDER = `[data-ui="slider"]:enabled`;

export const LIFT = `
@property --gum-lift { syntax: "<length>"; inherits: true; initial-value: 0px; }
${thumb(`[data-ui="slider"]:theme`, "border-width: 1px;")}
${thumb(`[data-ui="range-slider"]:theme > input`, "border-width: 1px;")}
${ui("slider", "range-slider")}:theme { --gum-track-line: ${INK}; }
:is([data-ui="slider"]:disabled, [data-ui="range-slider"][data-disabled]):theme { --gum-track-line: var(--color-fg-disabled); }
${["::-webkit-slider-runnable-track", "::-moz-range-track"].map((part) => `[data-ui="slider"]:theme${part} { box-shadow: inset 0 0 0 1px var(--gum-track-line); }`).join("\n")}
[data-ui="range-slider"]:theme::before, [data-ui="range-slider"]:theme::after { box-shadow: inset 0 0 0 1px var(--gum-track-line); }
/* 떠오르며 그림자가 바뀌어도 남도록 포커스는 윤곽선으로 그린다. */
${thumb(`[data-ui="slider"]:theme:focus-visible`, "outline: 2px solid var(--color-focus-primary); outline-offset: 2px; box-shadow: none;")}
${thumb(`[data-ui="range-slider"]:not([data-by-pointer]):theme > input:focus-visible`, "outline: 2px solid var(--color-focus-primary); outline-offset: 2px; box-shadow: none;")}
/*
 * 커서가 닿은 손잡이만 뜬다. 두 입력칸을 저마다 제 손잡이 둘레로 오려 그 자리에서만 커서를 받는다.
 * 받는 자리는 떠도 움직이지 않는다. 끄는 것은 바깥 상자가 맡으므로 그대로다.
 */
@media (hover: hover) {
${RANGE}:theme > input {
  --gum-at: calc((100% - var(--slider-thumb-width)) * var(--range-start));
  pointer-events: auto; cursor: pointer;
  clip-path: inset(-10px calc(100% - var(--gum-at) - var(--slider-thumb-width) - 7px) -10px calc(var(--gum-at) - 7px));
}
${RANGE}:theme > input:last-of-type { --gum-at: calc((100% - var(--slider-thumb-width)) * var(--range-end)); }
${RANGE}:theme > input:dir(rtl) { clip-path: inset(-10px calc(var(--gum-at) - 7px) -10px calc(100% - var(--gum-at) - var(--slider-thumb-width) - 7px)); }
}
/* 칩의 좌우 여백도 버튼으로 눌리게 한다. */
${CHIP}:theme > button[aria-pressed] { margin-inline-start: -14px; padding-inline-start: 14px; border-radius: 999px; }
${CHIP}:theme > button[aria-pressed]:last-child { margin-inline-end: -14px; padding-inline-end: 14px; }
${BIG}:theme { ${shade(fan(0))} }

@media (prefers-reduced-motion: no-preference) {
${LIFTED}:theme, ${ui("file-input", "segmented-code-input-cell")}:theme { --gum-lift: 0px; ${transition(["--gum-lift", "transform", ...FACE])} scale: 1; }
${ui("speed-dial-action")}:theme { ${MOVE} scale: 1; }
[data-ui="card"][data-interactive]:theme { ${transition(["box-shadow", "background-color"])} }
[data-ui="card"][data-interactive]:active:theme { ${PRESS} }
${HELD}:theme { ${RISING} ${rise(4, raised(4, SHADE))} }
/* 뜬 칸은 분홍 면과 그림자로 지금 자리를 알린다. 링까지 두르면 그림자가 가려진다. */
[data-ui="segmented-code-input-cell"][data-active][data-variant="box"]:theme { --tw-ring-shadow: 0 0 #0000; --tw-ring-offset-shadow: 0 0 #0000; }
[data-ui="file-input"][data-dragging]:theme::after { ${cover(4)} }
@media (hover: hover) {
${LIFTED}:hover:theme { ${RISING} ${rise(4)} }
${back(":hover")} { ${cover(4)} }
${LIFTED}:active:theme { ${RISING} ${rise(0)} ${PRESS} }
${back(":active")} { ${cover(4)} }
${BIG}:hover:theme { ${rise(8, fan(8))} }
${BIG}:active:theme { ${rise(0, fan(0))} }
${BIG}:is(:hover, :active):theme::after { ${cover(8)} }
${DIAL(":hover")}:theme { ${lift(4)} }
${DIAL(":active")}:theme { ${FLAT} ${PRESS} }
}
@media (hover: none) {
${LIFTED}:active:theme { ${RISING} ${rise(4)} }
${back(":active")} { ${cover(4)} }
${BIG}:active:theme { ${rise(4, fan(4))} }
${DIAL(":active")}:theme { ${lift(4)} }
}
${thumb(`${SLIDER}:theme`, transition(["transform", "box-shadow"]))}
${thumb(`${RANGE}:theme > input`, transition(["transform", "box-shadow"]))}
@media (hover: hover) {
${thumb(`${SLIDER}:hover:not(:active):theme`, `transform: translate(-3px, -3px); box-shadow: ${raised(3)};`)}
${thumb(`${RANGE}:not([data-dragging]):theme > input:hover`, `transform: translate(-3px, -3px); box-shadow: ${raised(3)};`)}
}

${BOXES}:theme, [data-ui="radio-indicator"]:theme { ${transition(["transform", "box-shadow"])} }
@media (hover: hover) { ${LABEL_HOVER(ui("checkbox", "checkbox-group-box"))}:theme, ${LABEL_HOVER(`[data-ui="radio"]`)}:theme [data-ui="radio-indicator"] { ${lift(2)} } }
${JUST_CHOSEN} + ${BOXES}:theme, input:checked + [data-ui="radio"]:theme [data-ui="radio-indicator"] { animation: gum-land ${time(150)} ${EASE}; }
[data-ui="chat-message"][data-new] [data-ui="chat-bubble"]:not([data-plain]):theme { animation: gum-drop ${time(180)} ${EASE}; }
}

/* 움직임을 줄인 화면에서는 뜨지 않고 바탕색으로 알린다. */
@media (prefers-reduced-motion: reduce) {
@media (hover: hover) {
${LIFTED}:hover:theme, ${DIAL(":hover")}:theme { background-color: var(--color-button-secondary-hover); }
${LABEL_HOVER(ui("checkbox", "checkbox-group-box"))}:theme, ${LABEL_HOVER(`[data-ui="radio"]`)}:theme [data-ui="radio-indicator"] { background-color: var(--color-bg-muted); }
${thumb(`${SLIDER}:hover:theme`, "background: color-mix(in srgb, var(--slider-thumb-background) 85%, #000);")}
${thumb(`${RANGE}:theme > input:hover`, "background: color-mix(in srgb, var(--slider-thumb-background) 85%, #000);")}
}
${LIFTED}:active:theme, ${DIAL(":active")}:theme { background-color: var(--color-button-secondary-active); scale: 1; }
${thumb(`${SLIDER}:active:theme`, "background: var(--color-primary);")}
${thumb(`${RANGE}[data-dragging]:theme > input:hover`, "background: var(--color-primary);")}
}`;
