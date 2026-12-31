import { defineTheme } from "@/theme";

import { DATE, DATE_KEYFRAMES } from "./date";
import { FIELD_KEYFRAMES, FIELDS } from "./field";
import { FLOAT, FLOAT_KEYFRAMES } from "./float";
import { FRAME_KEYFRAMES, FRAMES } from "./frame";
import { FILL_KEYFRAMES, GRAIN_KEYFRAMES } from "./grain";
import { GROUND } from "./ground";
import { LIGHT, PROPERTIES } from "./light";
import { PICK, PICK_KEYFRAMES } from "./pick";
import { PRESS } from "./press";
import { SCROLL_KEYFRAMES, SCROLL_MOTION, SCROLL_PROPERTIES } from "./scroll";
import { SHOW, SHOW_KEYFRAMES } from "./show";
import { STYLES } from "./styles";
import { COVER_PROPERTIES, WAIT, WAIT_KEYFRAMES } from "./wait";

const FLAT = "0 0 #0000";

/** 해상도 테마. 모든 것이 굵은 점에서 또렷해진다. 또렷할 때는 무채색이고 모서리는 모두 각지며, 네 귀퉁이에 손잡이가 달린 틀이 커서와 초점을 따라 날아다닌다. */
export const resol = defineTheme({
  name: "resol",
  accent: ["#1d1d1f", "#f1f1ef"],
  neutral: ["#77777b", "#88888c"],
  success: ["#5f7434", "#a9bd6a"],
  error: ["#cf3038", "#cf3038"],
  radius: "none",
  font: '"Pretendard Variable", "Apple SD Gothic Neo", sans-serif',
  tokens: {
    "--motion-track": "1",
    "--color-bg-page": ["#e7e7e8", "#222224"],
    "--color-bg-surface": ["#f8f8f8", "#2d2d30"],
    "--color-bg-subtle": ["#dadadc", "#39393c"],
    "--color-bg-muted": ["#dadadc", "#3b3b3f"],
    "--color-bg-faint": ["#efeff0", "#323235"],
    "--color-bg-disabled": ["#dadadc", "#39393c"],
    "--color-bg-overlay": ["#17171966", "#0c0c0eb3"],
    "--color-neutral-subtle": ["#dadadc", "#39393c"],
    "--color-fg-default": ["#1d1d1f", "#f4f4f4"],
    "--color-fg-muted": ["#4c4c50", "#bababe"],
    "--color-fg-subtle": ["#58585c", "#a6a6aa"],
    "--color-fg-disabled": ["#747478", "#87878b"],
    "--color-fg-on-primary": ["#ffffff", "#1b1b1d"],
    "--color-fg-on-error": "#ffffff",
    "--color-primary-fg": ["#1d1d1f", "#f4f4f4"],
    "--color-primary-subtle": ["#d6d6d9", "#434347"],
    "--color-border-default": ["#88888c", "#7a7a7e"],
    "--color-border-subtle": ["#c3c3c6", "#49494c"],
    "--color-focus-primary": ["#1d1d1f", "#ffffff"],
    "--color-bg-toast": ["#1d1d1f", "#f1f1ef"],
    "--color-fg-toast": ["#ffffff", "#1b1b1d"],
    "--color-fg-toast-muted": ["#ffffff", "#1b1b1d"],
    "--color-fg-toast-hover": ["#ffffff", "#1b1b1d"],
    "--color-bg-tooltip": ["#1d1d1f", "#f1f1ef"],
    "--color-fg-tooltip": ["#ffffff", "#1b1b1d"],
    "--color-bg-table-header": ["#e2e2e4", "#39393c"],
    "--color-bg-table-row-even": ["#f8f8f8", "#2d2d30"],
    "--color-bg-table-row-odd": ["#f1f1f2", "#27272a"],
    "--color-bg-table-row-plain": ["#f8f8f8", "#2d2d30"],
    "--color-bg-table-row-hover": ["#e6e6e8", "#38383b"],
    "--color-bg-table-row-selected": ["#d6d6d9", "#434347"],
    "--color-bg-table-row-selected-hover": ["#cbcbcf", "#4c4c50"],
    "--color-border-table-cell": ["#dadadc", "#3b3b3f"],
    "--color-border-table-header": ["#c3c3c6", "#49494c"],
    "--color-border-table-row-dashed": ["#c3c3c6", "#49494c"],
    "--color-chart-1": ["#1d1d1f", "#f1f1ef"],
    "--color-chart-2": ["#007eb0", "#5b93ff"],
    "--color-chart-3": ["#d8327f", "#ff6f63"],
    "--color-chart-4": ["#8a6400", "#f0c24a"],
    "--color-chart-5": ["#5a5ad0", "#c070d8"],
    "--color-chart-6": ["#38804b", "#3fcf7f"],
    "--radius-circle": "0px",
    "--radius-chip": "0px",
    "--radius-level-meter": "0px",
    "--shadow-control-src": FLAT,
    "--shadow-surface-src": FLAT,
    "--shadow-overlay-src": FLAT,
    "--shadow-tooltip-src": FLAT,
    "--slider-track-height": "8px",
    "--slider-track-radius": "0",
    "--slider-thumb-width": "14px",
    "--slider-thumb-height": "24px",
    "--slider-thumb-radius": "0",
    "--slider-mark-height": "20px",
    "--slider-track-rest": ["#d0d0d3", "#424246"],
    "--scrollbar-size": "10px",
    "--scrollbar-radius": "0",
    "--scrollbar-thumb": ["#bababd", "#4c4c50"],
    "--scrollbar-thumb-hover": ["#4c4c50", "#bababe"],
  },
  components: STYLES,
  // 하나라도 모르는 브라우저와 고대비에는 위의 색과 모양만 쓴다.
  css: `${PROPERTIES}
${COVER_PROPERTIES}
${SCROLL_PROPERTIES}
@supports (translate: 0) and (mask: none) and (color: color-mix(in srgb, red, red)) {
@media (forced-colors: none) {
${LIGHT}
${PRESS}
${PICK}
${FIELDS}
${FLOAT}
${DATE}
${WAIT}
${SHOW}
${GROUND}
${FRAMES}
@media (prefers-reduced-motion: no-preference) {
${GRAIN_KEYFRAMES}
${FILL_KEYFRAMES}
${FRAME_KEYFRAMES}
${PICK_KEYFRAMES}
${FIELD_KEYFRAMES}
${FLOAT_KEYFRAMES}
${DATE_KEYFRAMES}
${WAIT_KEYFRAMES}
${SHOW_KEYFRAMES}
${SCROLL_KEYFRAMES}
${SCROLL_MOTION}
}
}
}`,
});
