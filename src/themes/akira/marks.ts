import { flat, GROUND, INK, ruled, stripes, ui } from "./parts";

/** 상태와 갈래의 무늬. 색이 없으므로 채운 정도로 가르고 아이콘을 크게 그린다. */

const ALERT = ui("alert");
const BADGE = ui("badge");
const CHIP = ui("chip");
const SUMMARY = ui("toolbar-summary-item");
const DOT = ui("status-dot-mark");
const MARKER = ui("timeline-marker");
const CARD = `${ui("card")}[data-interactive]`;
const METER = ui("level-meter-segment");
const CHART = ui("chart-bar", "chart-slice", "chart-swatch");
const LINE_SWATCH = `${ui("chart-swatch")}[data-shape="line"]`;
/** 기본 아이콘은 모양으로 갈린다. 아이콘을 바꾸거나 숨긴 상태 글에만 네모를 붙인다. */
const OWN_ICON = `${ui("status-text-icon")}:has(> :is(.lucide-circle-check, .lucide-circle-x, .lucide-triangle-alert, .lucide-info))`;
const WORDS = `:is(${ui("text", "heading", "stat-change")}, ${ui("status-text-message")}:not(${OWN_ICON} + *))`;
const RAIL = `${ui("stepper-connector")}[data-orientation="horizontal"]`;
const color = (...names: string[]) => `:is(${names.map((name) => `[data-color="${name}"]`).join(", ")})`;
/** 선 차트의 줄. 색 이름마다 그린 길이와 비운 길이를 번갈아 적는다. */
const DASHES: [names: string[], lengths: number[]][] = [
  [["2", "error"], [10, 6]],
  [["3", "warning"], [3, 5]],
  [["4", "info"], [14, 5, 3, 5]],
  [["5"], [3, 4, 3, 10]],
  [["6"], [12, 4, 3, 4, 3, 4]],
];
/** 범례에서 같은 줄을 배경으로 그린다. */
function dashed(lengths: number[]) {
  let at = 0;
  const stops = lengths.map((length, index) => `${index % 2 === 0 ? INK : "transparent"} ${at}px ${(at += length)}px`);
  return `repeating-linear-gradient(90deg, ${stops.join(", ")})`;
}
/** 점과 시간순 표식. 중립은 작게 찬 점, 주 색은 마름모다. */
const spots = (mark: string) => `
${mark}${color("success", "primary")}:theme { background: ${INK}; }
${mark}${color("primary")}:theme { border-radius: 0; box-shadow: none; clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); scale: 1.3; }
${mark}${color("neutral")}:theme { background: ${INK}; scale: .6; }
${mark}${color("warning")}:theme { background: linear-gradient(0deg, ${INK} 50%, ${GROUND} 0); }`;
const PICKED_CARD = `0 0 0 2px ${GROUND}, 0 0 0 5px ${INK}`;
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
/* 묻는 토스트의 주의와 위험은 아이콘이 같아 색으로만 갈린다. 위험은 빗금을 두른다. */
${ui("action-toast")}[data-tone="danger"]:theme { border: 6px solid transparent; background: ${flat("var(--akira-a)")} padding-box, ${stripes(4, "var(--akira-b)", "var(--akira-a)")} border-box var(--akira-a); }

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
${BADGE}[data-variant="fill"]${color("success")}:theme { padding-inline-start: 18px; background-image: ${flat(INK)}, ${flat(GROUND)}; background-origin: border-box; background-size: 12px 100%, 14px 100%; background-repeat: no-repeat; }
${BADGE}:theme:dir(rtl) { background-position-x: 100%; }
/* 칩과 도구 모음의 요약은 글 앞의 작은 네모로 가른다. */
:is(${CHIP}${color("success", "error", "warning", "info")}, ${SUMMARY}:not([data-variant="neutral"])):theme::before { content: ""; flex: none; width: 10px; height: 10px; box-shadow: inset 0 0 0 1px currentColor; }
:is(${CHIP}${color("success")}, ${SUMMARY}[data-variant="success"]):theme::before { background: currentColor; }
:is(${CHIP}${color("error")}, ${SUMMARY}[data-variant="error"]):theme::before { background: ${stripes(2, "currentColor", "transparent")}; }
:is(${CHIP}${color("warning")}, ${SUMMARY}[data-variant="warning"]):theme::before { background: linear-gradient(transparent 50%, currentColor 0); }
${CHIP}${color("primary")}:not([data-selectable], [data-disabled]):theme { background: ${INK}; color: ${GROUND}; }

${DOT}:theme { box-shadow: inset 0 0 0 2px ${INK}; background: ${GROUND}; border-radius: 50%; }
${spots(DOT)}
${DOT}${color("error")}:theme { border-radius: 0; box-shadow: none; background: ${INK}; scale: 1.25; clip-path: polygon(20% 0, 50% 30%, 80% 0, 100% 20%, 70% 50%, 100% 80%, 80% 100%, 50% 70%, 20% 100%, 0 80%, 30% 50%, 0 20%); }

/* 시간순 표식은 네모다. 아이콘을 담은 것은 무늬를 둘레에만 둘러 아이콘이 읽힌다. */
${MARKER}:theme { box-shadow: inset 0 0 0 2px ${INK}; background: ${GROUND}; }
${spots(`${MARKER}:not([data-icon])`)}
${MARKER}:not([data-icon])${color("error")}:theme { background: ${stripes(2)}; }
${MARKER}[data-icon]:theme { border: 0; }
${MARKER}[data-icon]${color("neutral")}:theme { box-shadow: inset 0 0 0 1px ${INK}; }
${MARKER}[data-icon]${color("success", "primary")}:theme { background: ${INK}; color: ${GROUND}; }
${MARKER}[data-icon]${color("primary")}:theme { box-shadow: inset 0 0 0 2px ${INK}, inset 0 0 0 3px ${GROUND}; }
${MARKER}[data-icon]${color("error")}:theme { background: ${flat(GROUND)} center / 16px 16px no-repeat, ${stripes(2)}; }
${MARKER}[data-icon]${color("warning")}:theme { background: ${flat(GROUND)} center / 16px 16px no-repeat, ${ruled(2, 2)}; }

/* 상태를 알리는 글과 제목, 지표의 오르내림도 앞의 작은 네모로 가른다. */
${WORDS}${color("success", "warning", "error", "info")}:theme::before { content: ""; display: inline-block; width: .6em; height: .6em; margin-inline-end: .4em; box-shadow: inset 0 0 0 1.5px currentColor; }
${ui("status-text-message")}:theme::before { flex: none; margin-top: .45em; }
${WORDS}${color("success")}:theme::before { background: currentColor; }
${WORDS}${color("error")}:theme::before { background: ${stripes(2, "currentColor", "transparent")}; }
${WORDS}${color("warning")}:theme::before { background: linear-gradient(transparent 50%, currentColor 0); }

/* 채운 카드는 고른 것을 알리는 바깥 선이 면과 같은 색이라 묻힌다. 한 칸 띄워 두른다. */
${ui("card")}[data-variant="filled"][data-selected]:theme { box-shadow: ${PICKED_CARD}; }
@media (hover: hover) {
  ${CARD}:not([data-variant="filled"]):hover:theme { background-color: var(--color-bg-muted); }
  ${CARD}[data-variant="filled"]:hover:theme { box-shadow: inset 0 0 0 4px currentColor; }
  ${CARD}[data-variant="filled"][data-selected]:hover:theme { box-shadow: ${PICKED_CARD}, inset 0 0 0 4px currentColor; }
}

/* 위험한 메뉴는 앞에 빗금을 찬다. */
${ui("menu-item")}[data-danger]:theme { position: relative; padding-inline-start: 16px; }
${ui("menu-item")}[data-danger]:theme::before { content: ""; position: absolute; inset-block: 3px; inset-inline-start: 3px; width: 6px; background: ${stripes(3, "currentColor", "transparent")}; }

${METER}[data-tone="warning"][data-lit]:theme { background: ${ruled(2, 3)}; }
${METER}[data-tone="danger"][data-lit]:theme { background: ${stripes(3)}; }

${CHART}:theme { background: ${INK}; }
${ui("chart-bar", "chart-swatch")}:theme { box-shadow: inset 0 0 0 2px ${INK}; }
/* 작은 칸에서도 무늬가 읽히게 키운다. */
${ui("chart-swatch")}[data-shape="square"]:theme { width: 16px; height: 16px; }
${CHART}${color("2", "error")}:theme { background: ${stripes(4)}; }
${CHART}${color("3", "warning")}:theme { box-sizing: border-box; padding-block: 2px; background: ${ruled(2, 4)}; ${INSET} }
${CHART}${color("4", "info")}:theme { background: radial-gradient(circle, ${INK} 1.3px, ${GROUND} 1.8px) 0 0 / 7px 7px; }
${CHART}${color("5")}:theme { background: repeating-linear-gradient(90deg, ${INK} 0 2px, ${GROUND} 2px 6px); }
${CHART}${color("6")}:theme { background: repeating-conic-gradient(${INK} 0 25%, ${GROUND} 0 50%) 0 0 / 8px 8px; }
${ui("chart-line")}:theme { stroke-linecap: butt; }
${LINE_SWATCH}:theme { width: 34px; box-shadow: none; }
${DASHES.map(([names, lengths]) => `${ui("chart-line")}${color(...names)}:theme { stroke-dasharray: ${lengths.join(" ")}; }
${LINE_SWATCH}${color(...names)}:theme { padding: 0; background: ${dashed(lengths)}; }`).join("\n")}

/* 지난 단계는 굵은 목으로 이어 한 덩어리가 된다. */
${RAIL}:theme { top: 9px; height: 10px; left: calc(50% + 12px); right: calc(-50% + 12px); background: ${flat(INK)} center / 100% 2px no-repeat; }
${RAIL}[data-status="completed"]:theme { background: ${INK}; }`;
