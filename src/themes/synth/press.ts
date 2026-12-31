import { LOOP } from "./images";
import { CORAL, NIGHT_INK, OFF, ON, OUT, see, SOFT, t, ui, VIOLET, wash } from "./light";

/** 누르는 것. 버튼은 하늘을 보는 창이고, 올리면 시간이 조금 흐르고 누르면 하루가 지나간다. */

const BUTTONS = ui("button", "icon-button");
const FILLED = `${BUTTONS}[data-appearance="filled"]`;
const OUTLINED = `${BUTTONS}[data-appearance="outlined"]:not([data-variant="danger"])`;
export const SUNNY = `:is(${FILLED}[data-variant="primary"], ${ui("speed-dial-trigger")})`;
const BARE = `${BUTTONS}[data-appearance="transparent"]`;
const CHOICE = `:is(${ui("toggle-button")}, ${ui("chip")}[data-selectable])`;
const NIGHT = `:is(${OUTLINED}, ${FILLED}:is([data-variant="secondary"], [data-variant="tertiary"]), ${CHOICE}, ${ui("speed-dial-action")})`;
const LIT = ":is([data-pressed], [data-selected])";
const STATUSES = ["success", "warning", "error", "info"] as const;
const WINDOW = `:is(${SUNNY}, ${NIGHT})`;
const ACTION = ui("speed-dial-action");
const DIAL_DELAY = "var(--motion-delay, 0ms) * var(--synth-pace)";

export const PRESS = `
${WINDOW}${ON}:theme { --synth-rest: -6px; --synth-y: var(--synth-rest); --track-pointer: 1; transition: --synth-y ${t(420)} ${SOFT}, border-color ${t(160)}, color ${t(160)}; }
${SUNNY}${ON}:theme { --synth-rest: 18px; border-color: transparent; ${see("sky")} color: ${NIGHT_INK}; }
${NIGHT}${ON}:theme { ${see("dusk")} border: 1.5px solid var(--color-border-default); color: var(--color-fg-default); }
/* 외곽선 버튼은 쉬는 동안 바탕이 비치고, 땅거미가 지나갈 때만 면이 생긴다. */
${OUTLINED}${ON}:theme { ${see("dusk-open")} }
${OUTLINED}[data-variant="primary"]${ON}:theme { border-color: ${CORAL}; color: var(--color-primary-fg); }
${NIGHT}:is(${BUTTONS}[data-variant="tertiary"])${ON}:theme { border-color: var(--color-border-subtle); color: var(--color-fg-muted); }
${NIGHT}${LIT}${ON}:theme { --synth-rest: 102px; border-color: var(--synth-edge); }
/* 종류가 있는 칩은 테두리로 가르고, 고르면 바탕에도 그 색을 깐다. 땅거미는 올리거나 누를 때 그 위로 지나간다. */
${STATUSES.map((color) => `${NIGHT}[data-color="${color}"]${ON}:theme { border-color: var(--color-${color}-border); }`).join("\n")}
${STATUSES.map((color) => `${NIGHT}${LIT}[data-color="${color}"]${ON}:theme { --synth-rest: -6px; ${see("dusk-open")} background-color: color-mix(in oklab, var(--color-${color}) 28%, var(--color-bg-surface)); border-color: var(--color-${color}); }`).join("\n")}
@media (hover: hover) {
  ${SUNNY}${ON}:hover:theme { --synth-rest: 57px; }
  ${NIGHT}${ON}:not(${LIT}):hover:theme { --synth-rest: 66px; border-color: var(--color-focus-primary); color: var(--color-fg-default); }
  ${NIGHT}${LIT}${ON}:hover:theme { --synth-rest: 126px; }
}
${WINDOW}${ON}:active:theme { translate: 0 1px; }
${["a", "b"].map((name) => `${WINDOW}${ON}[data-press="${name}"]:theme { animation: synth-day-${name} ${t(640)} ${OUT}; }`).join("\n")}

/* 비활성은 글자와 선만 흐리면 잘 드러나지 않아 회색 바탕을 깐다. 고른 것은 선을 남겨 가른다. */
${BUTTONS}[data-appearance="outlined"]${OFF}:theme, ${CHOICE}${OFF}:theme { border-color: var(--color-border-subtle); background: var(--color-bg-disabled); color: var(--color-fg-disabled); }
${CHOICE}${LIT}${OFF}:theme { border-color: var(--color-fg-disabled); }
${ui("chip", "file-input")}${OFF}:theme { background: var(--color-bg-disabled); }

/* 바탕이 없는 버튼은 놓인 면의 색과 상관없이 보이게 글자색을 옅게 깐다. */
@media (hover: hover) { ${BARE}${ON}:hover:theme { background: ${wash(8, "currentColor")}; } }
${BARE}${ON}:active:theme { background: ${wash(18, "currentColor")}; }
${BARE}:not([data-variant="danger"])${ON}:is(:hover, :active):theme { color: var(--color-fg-default); }
${BARE}[data-variant="danger"]${ON}:is(:hover, :active):theme { color: color-mix(in srgb, var(--color-fg-danger) 70%, var(--color-fg-default)); }
${BARE}[data-variant="danger"]${ON}:active:theme { background: ${wash(12, "currentColor")}; }

/* 펼친 단추 뒤에서 주황과 보라 고리가 오른쪽 아래로 빠져나오며 깜빡이다 켜진다. */
${ui("speed-dial")}:theme [role="menuitem"] { isolation: isolate; }
${ACTION}:theme { position: relative; margin: 0 8px 8px 0; }
${ACTION}${ON}:theme { scale: none; }
${ACTION}:theme::before, ${ACTION}:theme::after { content: ""; position: absolute; z-index: -1; inset: -1.5px; border-radius: inherit; border: 2px solid ${CORAL}; translate: 4px 4px; pointer-events: none; animation: synth-neon-near ${t(520)} linear calc(${DIAL_DELAY} + ${t(90)}) backwards; }
${ACTION}:theme::after { border-color: ${VIOLET}; translate: 8px 8px; animation-name: synth-neon-far; animation-delay: calc(${DIAL_DELAY} + ${t(190)}); }`;

const neon = (name: string, over: number) =>
  `@keyframes synth-neon-${name} { 0% { translate: 0 0; opacity: 0; } 25% { opacity: 1; } 32% { opacity: .15; } 42% { opacity: 1; } 50% { translate: ${over}px ${over}px; opacity: .35; } 58%, 100% { opacity: 1; } }`;
/** 이름만 다른 둘을 번갈아 걸어, 잇달아 눌러도 처음부터 다시 지나간다. */
export const PRESS_KEYFRAMES = `
${["a", "b"].map((name) => `@keyframes synth-day-${name} { to { --synth-y: calc(var(--synth-rest) + ${LOOP}px); } }`).join("\n")}
${neon("near", 6)}
${neon("far", 11)}`;
