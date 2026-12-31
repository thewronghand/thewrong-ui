import { flat, GROUND, INK, ruled, stripes, ui } from "./parts";

/** 상태와 갈래의 무늬. 색이 없으므로 채운 정도로 가르고 아이콘을 크게 그린다. */

const ALERT = ui("alert");
const BADGE = ui("badge");
const CHIP = ui("chip");
const DOT = ui("status-dot-mark");
const METER = ui("level-meter-segment");
const CHART = ui("chart-bar", "chart-slice", "chart-swatch");
const RAIL = `${ui("stepper-connector")}[data-orientation="horizontal"]`;
const color = (...names: string[]) => `:is(${names.map((name) => `[data-color="${name}"]`).join(", ")})`;
/** 줄무늬가 끝에 붙지 않게 안쪽에만 그린다. */
const INSET = "background-origin: content-box; background-clip: content-box;";

export const MARKS = `
${ui("status-text")}:theme svg { width: 20px; height: 20px; }
${ui("alert-icon")}:theme { height: auto; align-items: flex-start; }
${ui("alert-icon")}:theme svg { width: 38px; height: 38px; stroke-width: 2; }
${ui("toast-icon")}:theme { width: 36px; height: 36px; margin-inline: 2px 0; }
${ui("toast")}:theme { padding-block: 10px; }
${ui("toast")}:theme > div:first-child { justify-content: flex-start; }
${ui("toast-message")}:theme { font-size: 15px; }
${ui("toast-message")}:theme > div { margin-inline: 4px; }
${ui("toast")}[data-type="error"]:theme { padding-inline-start: 32px; background: ${stripes(6, "var(--akira-b)", "var(--akira-a)")} 0 0 / 22px 100% no-repeat, var(--akira-a); }
${ui("toast")}[data-type="error"]:theme:dir(rtl) { background-position: 100% 0; }

${ALERT}:theme::before { content: ""; position: absolute; inset-block: 0; inset-inline-start: 0; width: 18px; border-inline-end: 2px solid ${INK}; }
${ALERT}${color("success")}:theme::before { background: ${INK}; }
${ALERT}${color("error")}:theme::before { background: ${stripes(6)}; }
${ALERT}${color("warning")}:theme::before { padding-block: 3px; background: ${ruled(3, 5)}; ${INSET} }
${ALERT}${color("neutral")}:theme::before { display: none; }
${ALERT}${color("neutral")}:theme { padding-inline-start: 16px; }

${BADGE}${color("error", "warning", "info")}:theme { padding-inline-start: 18px; background-origin: border-box; background-repeat: no-repeat; background-size: 12px 100%, 14px 100%; }
${BADGE}${color("error")}:theme { background-image: ${stripes(3)}, ${flat(INK)}; }
${BADGE}${color("info")}:theme { background-image: ${flat(GROUND)}, ${flat(INK)}; }
${BADGE}${color("warning")}:theme { background-image: linear-gradient(transparent 1.5px, ${INK} 0 3.5px, transparent 0), ${flat(GROUND)}, ${flat(INK)}; background-size: 12px 5px, 12px 100%, 14px 100%; background-repeat: no-repeat round, no-repeat, no-repeat; background-origin: padding-box, border-box, border-box; }
${BADGE}[data-variant="weak"]${color("success")}:theme { padding-inline-start: 18px; background-image: ${flat(INK)}; background-origin: border-box; background-size: 12px 100%; background-repeat: no-repeat; }
${BADGE}:theme:dir(rtl) { background-position-x: 100%; }
/* 칩은 글 앞의 작은 네모로 가른다. */
${CHIP}${color("success", "error", "warning", "info")}:theme::before { content: ""; flex: none; width: 9px; height: 9px; box-shadow: inset 0 0 0 1.5px currentColor; }
${CHIP}${color("success")}:theme::before { background: currentColor; }
${CHIP}${color("error")}:theme::before { background: ${stripes(2, "currentColor", "transparent")}; }
${CHIP}${color("warning")}:theme::before { background: linear-gradient(transparent 50%, currentColor 0); }
${CHIP}${color("primary")}:not([data-selectable], [data-disabled]):theme { background: ${INK}; color: ${GROUND}; }

${DOT}:theme { box-shadow: inset 0 0 0 2px ${INK}; background: ${GROUND}; border-radius: 50%; }
${DOT}${color("success", "primary")}:theme { background: ${INK}; }
${DOT}${color("warning")}:theme { background: linear-gradient(0deg, ${INK} 50%, ${GROUND} 0); }
${DOT}${color("error")}:theme { border-radius: 0; box-shadow: none; background: ${INK}; scale: 1.25; clip-path: polygon(20% 0, 50% 30%, 80% 0, 100% 20%, 70% 50%, 100% 80%, 80% 100%, 50% 70%, 20% 100%, 0 80%, 30% 50%, 0 20%); }

/* 위험한 메뉴는 앞에 빗금을 찬다. */
${ui("menu-item")}[data-danger]:theme { position: relative; }
${ui("menu-item")}[data-danger]:theme::before { content: ""; position: absolute; inset-block: 3px; inset-inline-start: 3px; width: 6px; background: ${stripes(3, "currentColor", "transparent")}; }

${METER}[data-tone="warning"][data-lit]:theme { background: ${ruled(2, 3)}; }
${METER}[data-tone="danger"][data-lit]:theme { background: ${stripes(3)}; }

${CHART}:theme { background: ${INK}; }
${ui("chart-bar", "chart-swatch")}:theme { box-shadow: inset 0 0 0 2px ${INK}; }
${CHART}${color("2", "error")}:theme { background: ${stripes(4)}; }
${CHART}${color("3", "warning")}:theme { box-sizing: border-box; padding-block: 2px; background: ${ruled(2, 4)}; ${INSET} }
${CHART}${color("4", "info")}:theme { background: ${GROUND}; }
${CHART}${color("5")}:theme { background: repeating-linear-gradient(90deg, ${INK} 0 2px, ${GROUND} 2px 6px); }
${CHART}${color("6")}:theme { background: repeating-conic-gradient(${INK} 0 25%, ${GROUND} 0 50%) 0 0 / 8px 8px; }
${ui("chart-line")}${color("2")}:theme { stroke-dasharray: 10 6; }
${ui("chart-line")}${color("3")}:theme { stroke-dasharray: 3 5; }

/* 지난 단계는 굵은 목으로 이어 한 덩어리가 된다. */
${RAIL}:theme { top: 9px; height: 10px; left: calc(50% + 12px); right: calc(-50% + 12px); background: ${flat(INK)} center / 100% 2px no-repeat; }
${RAIL}[data-status="completed"]:theme { background: ${INK}; }`;
