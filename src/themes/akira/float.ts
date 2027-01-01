import { enter, GROUND, image, INK, leave, OUT, t, ui, UNCOVER, wiped } from "./parts";
import { TRACE } from "./scroll";

/** 떠서 열리는 것. 꼬리빛을 앞세워 드러나고, 닫으면 같은 쪽으로 빨려 나간다. */

const PANELS = ui("menu", "select-panel", "popover", "picker-panel", "suggestion-panel", "search-box-panel", "tooltip", "info-tooltip-content", "chart-tooltip", "speed-dial-action");
const DIALOGS = ui("modal", "command-palette");
const TOASTS = ui("toast", "action-toast");
const SCRIMS = ui("modal-backdrop", "drawer-backdrop", "bottom-sheet-backdrop", "command-palette-backdrop", "app-shell-backdrop", "lightbox-backdrop");
/** 안의 스크롤 막대까지 움직이는 창. 닫는 동안에도 재야 멈춰 있던 막대가 풀리지 않는다. */
const watching = (selector: string, animation: string) => `${selector}:theme { ${TRACE.alsoWatch(animation)} }`;

export const FLOAT = `
${SCRIMS}:theme { image-rendering: pixelated; background: ${image("veil", "ground")} 0 0 / 96px 96px, color-mix(in srgb, ${GROUND} 55%, transparent); }`;

export const FLOAT_MOTION = `
${PANELS}:theme { ${wiped()} animation: ${enter(300)}; }
${PANELS}[data-closing]:theme { animation: ${leave(150)}; }
/* 큰 창은 잉크 한 장이 먼저 지나가고, 그것이 걷히며 내용이 나온다. */
${DIALOGS}:theme { ${wiped()} animation: ${enter(300)}; }
${DIALOGS}:theme::after { content: ""; position: absolute; inset: 0; z-index: 9; pointer-events: none; image-rendering: pixelated; background: ${INK}; ${UNCOVER} animation: akira-in ${t(420)} ${OUT} ${t(130)} both; }
${DIALOGS}[data-closing]:theme { animation: ${leave(200)}; }
${TOASTS}:theme { ${wiped()} animation: ${enter(420)}; }
${TOASTS}[data-closing]:theme { animation: ${leave(200)}; }
${ui("drawer")}:theme { ${wiped("left")} animation: ${enter(520)}; }
${ui("bottom-sheet")}:theme { ${wiped("up")} animation: ${enter(520)}; }
/* 앱이 넣은 내용의 마스크와 애니메이션을 덮지 않게 내용이 아니라 칸에 건다. */
${ui("tabs-panel")}:theme { ${wiped()} animation: ${enter(420)}; }`;
/** 스크롤 막대를 그리는 브라우저에서만. */
export const FLOAT_WATCH = [
  watching(ui("modal", "command-palette", "popover", "select-panel"), enter(300)),
  watching(ui("drawer", "bottom-sheet"), enter(520)),
  watching(ui("tabs-panel"), enter(420)),
  watching(`${ui("popover", "select-panel")}[data-closing]`, leave(150)),
  watching(`${DIALOGS}[data-closing]`, leave(200)),
].join("\n");
