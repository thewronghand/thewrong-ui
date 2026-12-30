import { EASE, time, ui } from "./motion";

/** 떠서 열리는 것. 화면에서 떨어져 나오듯 그림자가 생기며 떠오르고, 닫힐 때는 도로 붙는다. 드로어와 바텀시트는 기본 움직임을 쓴다. */
export const FLOAT = `
/* 제 크기의 절반만큼 옮겨 가운데를 잡으면 반 픽셀에 놓여, 1px 선이 흐려지고 다 열린 순간 그림자가 한 줄 튄다. */
[data-ui="modal"]:theme { left: round(50%, 1px); top: round(50%, 1px); transform: translate(round(-50%, 1px), round(-50%, 1px)) !important; }
@media (prefers-reduced-motion: no-preference) {
${ui("menu", "select-panel", "popover", "suggestion-panel", "picker-panel", "search-box-panel")}:theme { animation: gum-up ${time(150)} ${EASE}; }
${ui("menu", "select-panel", "popover", "picker-panel")}[data-closing]:theme { animation: gum-down ${time(100)} ${EASE} forwards; }
[data-ui="tooltip"]:theme { animation: gum-tip ${time(120)} ${EASE}; }
[data-ui="tooltip"][data-closing]:theme { animation: gum-tip-out ${time(100)} ${EASE} forwards; }
${ui("modal", "command-palette")}:theme { animation: gum-dialog-open ${time(200)} ${EASE}; }
${ui("modal", "command-palette")}[data-closing]:theme { animation: gum-dialog-shut ${time(160)} ${EASE} forwards; }
/* 토스트는 좁은 화면에서 위에 뜬다. 가까운 가장자리에서 들어오고, 지워질 때까지 남는 동안 보이지 않게 사라지며 나간다. */
[data-ui="toast"].ui-toast:theme { --gum-toast-from: calc(100% + 100px); animation: gum-toast ${time(260)} cubic-bezier(0.2, 1.2, 0.4, 1); }
[data-ui="toast"][data-closing].ui-toast:theme { animation: gum-toast-out ${time(180)} ${EASE} forwards; }
@media (max-width: 639px) { [data-ui="toast"].ui-toast:theme { --gum-toast-from: calc(-100% - 100px); } }
}`;
