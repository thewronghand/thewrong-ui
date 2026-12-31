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
${FILLED}${ON}[data-variant="tertiary"]:theme { color: var(--color-fg-muted); }
${OUTLINED}${ON}:theme { background: none; border: 1.5px solid var(--color-border-default); }
${OUTLINED}${ON}:not([data-variant="danger"]):theme { color: var(--color-fg-default); }
${OUTLINED}${ON}[data-variant="primary"]:theme { border-color: var(--resol-solid); }
${OUTLINED}${ON}[data-variant="tertiary"]:theme { border-color: var(--color-border-subtle); }
${ui("button", "icon-button")}:is([data-appearance="filled"], [data-appearance="outlined"])${OFF}:theme { border-color: transparent; background: var(--color-bg-disabled); color: var(--color-fg-disabled); }

${TAPPED}:theme { position: relative; }
${TAPPED}${ON}:theme { --track-pointer: 1; }
${TAPPED}${ON}[data-press]:theme::after { ${TINT} }
${["a", "b"].map((name) => `${TAPPED}${ON}[data-press="${name}"]:theme { animation: resol-tap-${name} ${t(250)} step-end; }
${TAPPED}${ON}[data-press="${name}"]:theme::after { animation: resol-tap-tint-${name} ${t(250)} step-end; }`).join("\n")}

/* 지금 쪽만 굵다. 다른 쪽 번호가 꺼진 글자색이면 읽히지 않는다. */
${ui("pagination-button")}:enabled:not([data-current]):theme { color: var(--color-fg-muted); }

/* 꺼진 채로도 지금 어디에 있는지는 보인다. */
${ui("side-nav-item")}[data-current]${OFF}:theme { background: var(--color-bg-muted); }

${CARD}:theme { isolation: isolate; overflow: clip; border-color: transparent; background: var(--color-bg-surface); }
${CARD}[data-variant="filled"]:theme { background: var(--color-bg-subtle); }
${CARD}[data-variant="outlined"]:theme { border-color: var(--color-border-faint); }
${CARD}[data-selected]:theme { border-color: var(--resol-line); }`;
