import { EASE, time, ui } from "./motion";

/** 떠서 열리는 것. 화면에서 떨어져 나오듯 그림자가 생기며 떠오르고, 닫힐 때는 도로 붙는다. 드로어와 바텀시트는 기본 움직임을 쓴다. */
export const FLOAT = `
@media (prefers-reduced-motion: no-preference) {
${ui("menu", "select-panel", "suggestion-panel", "picker-panel", "search-box-panel")}:theme { animation: gum-up ${time(150)} ${EASE}; }
${ui("menu", "select-panel", "suggestion-panel")}[data-closing]:theme { animation: gum-down ${time(100)} ${EASE} forwards; }
[data-ui="popover"]:theme { animation: gum-pop-up ${time(150)} ${EASE}; }
[data-ui="popover"][data-closing]:theme { animation: gum-pop-down ${time(100)} ${EASE} forwards; }
[data-ui="tooltip"]:theme { animation: gum-tip ${time(120)} ${EASE}; }
[data-ui="modal"]:theme { animation: gum-modal-open ${time(260)} ${EASE}; }
[data-ui="modal"][inert]:theme { animation: gum-modal-shut ${time(160)} ${EASE} forwards; }
[data-ui="command-palette"]:theme { animation: gum-palette-open ${time(200)} ${EASE}; }
[data-ui="command-palette"][data-closing]:theme { animation: gum-palette-shut ${time(160)} ${EASE} forwards; }
[data-ui="toast"].ui-toast:theme { animation: gum-toast ${time(260)} cubic-bezier(0.2, 1.2, 0.4, 1); }
[data-ui="toast"][data-closing].ui-toast:theme { animation: gum-toast-out ${time(180)} ${EASE} forwards; }
}`;
