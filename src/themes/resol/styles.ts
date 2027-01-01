import type { StyleRule, ThemeInput } from "@/theme";

/** 색 말고 바꾸는 모양. 모서리는 모두 각지고, 제목은 굵고 촘촘하다. */

const TITLE: StyleRule = { fontWeight: "750", letterSpacing: "-0.025em" };
const BOLD = { base: { fontWeight: "650" } } as const;
/** 반경 토큰을 쓰지 않아 둥글게 남는 자리. */
const SQUARE = { base: { borderRadius: "0" } } as const;

export const STYLES: ThemeInput["components"] = {
  heading: { base: TITLE },
  "page-title": { base: TITLE },
  "card-title": { base: TITLE },
  "modal-title": { base: TITLE },
  "drawer-title": { base: TITLE },
  "bottom-sheet-title": { base: TITLE },
  "stat-value": { base: TITLE },
  button: BOLD,
  switch: SQUARE,
  "switch-thumb": SQUARE,
  progress: SQUARE,
  "progress-bar": SQUARE,
  "status-dot-mark": SQUARE,
  "picker-day-marker": SQUARE,
  "picker-month-marker": SQUARE,
  "picker-day-band": SQUARE,
  "picker-month-band": SQUARE,
  "level-meter-segment": SQUARE,
  "carousel-indicator": SQUARE,
  "stepper-marker": SQUARE,
  "bottom-sheet-handle": SQUARE,
  "lightbox-control": SQUARE,
  "info-tooltip": SQUARE,
  "chat-typing": SQUARE,
  "chart-swatch": SQUARE,
  "chart-bar": SQUARE,
  toast: { base: { width: "fit-content", maxWidth: "min(680px, calc(100vw - 32px))", borderRadius: "0" } },
};
