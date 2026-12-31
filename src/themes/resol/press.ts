import { t, TINT, ui } from "./grain";
import { OFF, ON } from "./light";

/** 누르는 것. 버튼은 단색 면이다. 올림과 초점은 `frame.ts`의 틀이 알리고, 누르면 글자까지 한순간 점으로 풀렸다가 돌아온다. */

const FACED = `${ui("button")}:is([data-appearance="filled"], [data-appearance="outlined"])`;
const FILLED = `${ui("button", "icon-button")}[data-appearance="filled"]`;
const OUTLINED = `${ui("button", "icon-button")}[data-appearance="outlined"]`;
const QUIET = ':is([data-variant="secondary"], [data-variant="tertiary"])';
const TAPPED = `:is(${FACED}, ${ui("icon-button", "toggle-button")}, ${ui("chip")}[data-selectable])`;
const CARD = ui("card");

export const PRESS = `
${FACED}:theme { position: relative; isolation: isolate; border-color: transparent; background-origin: border-box; }
${FILLED}${ON}[data-variant="primary"]:theme { background: var(--resol-solid); color: var(--resol-on); }
${FILLED}${ON}[data-variant="danger"]:theme { background: var(--resol-warm); color: var(--resol-warm-text); }
${FILLED}${ON}${QUIET}:theme { background: var(--resol-quiet); color: var(--color-fg-default); }
${OUTLINED}${ON}:theme { background: none; border: 1.5px solid var(--color-border-default); }
${OUTLINED}${ON}:not([data-variant="danger"]):theme { color: var(--color-fg-default); }
${ui("button", "icon-button")}:is([data-appearance="filled"], [data-appearance="outlined"])${OFF}:theme { border-color: transparent; background: var(--color-bg-disabled); color: var(--color-fg-disabled); }

${TAPPED}:theme { position: relative; --track-pointer: 1; }
${TAPPED}[data-press]:theme::after { ${TINT} }
${["a", "b"].map((name) => `${TAPPED}${ON}[data-press="${name}"]:theme { animation: resol-tap-${name} ${t(250)} step-end; }
${TAPPED}${ON}[data-press="${name}"]:theme::after { animation: resol-tap-tint-${name} ${t(250)} step-end; }`).join("\n")}

${CARD}:theme { isolation: isolate; overflow: clip; border-color: transparent; background: var(--color-bg-surface); }
${CARD}[data-variant="outlined"]:theme { border-color: var(--color-border-faint); }
${CARD}[data-selected]:theme { border-color: var(--resol-line); }`;
