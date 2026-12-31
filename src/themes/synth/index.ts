import { defineTheme } from "@/theme";

import { DATE, DATE_KEYFRAMES } from "./date";
import { FIELD_KEYFRAMES, FIELDS } from "./field";
import { FLOAT, FLOAT_KEYFRAMES } from "./float";
import { GROUND } from "./ground";
import { LIGHT, LIGHT_KEYFRAMES, PROPERTIES } from "./light";
import { PICK } from "./pick";
import { PRESS, PRESS_KEYFRAMES } from "./press";
import { SCROLL_KEYFRAMES, SCROLL_MOTION, SCROLL_PROPERTIES } from "./scroll";
import { SHOW } from "./show";
import { STYLES } from "./styles";
import { WAIT, WAIT_KEYFRAMES } from "./wait";

const BODY = '"Pretendard Variable", "Apple SD Gothic Neo", sans-serif';
const FLAT = "0 0 #0000";

/** 신스웨이브 테마. 노을을 가로살로 끊어 그리고, 창과 막대가 그 살로 열리고 채워진다. 라이트는 새벽이다. */
export const synth = defineTheme({
  name: "synth",
  accent: ["#e0366f", "#ff7a59"],
  neutral: ["#8a6f9c", "#6d5fae"],
  success: ["#12805c", "#4fe0a4"],
  warning: ["#b36a00", "#ffd75e"],
  error: ["#cf1f3a", "#e8324a"],
  info: ["#0b7690", "#4fe3f2"],
  radius: 8,
  font: { body: BODY, display: `"Synth Display", ${BODY}`, control: BODY },
  tokens: {
    "--motion-track": "1",
    "--color-bg-page": ["#f8e9ef", "#120f2e"],
    "--color-bg-surface": ["#fffafc", "#1c1843"],
    "--color-bg-subtle": ["#f3dee9", "#262056"],
    "--color-bg-muted": ["#f0d8e4", "#362d72"],
    "--color-bg-faint": ["#fdf2f6", "#181439"],
    "--color-bg-disabled": ["#dfdae3", "#2e2a4c"],
    "--color-icon-disabled": ["#b9b0c0", "#6a648c"],
    "--color-bg-table-header": ["#f3dce8", "#262056"],
    "--color-bg-table-row-even": ["#fffafc", "#1c1843"],
    "--color-bg-table-row-odd": ["#fdf2f6", "#181439"],
    "--color-bg-table-row-plain": ["#fffafc", "#1c1843"],
    "--color-bg-table-row-hover": ["#fbe3ec", "#2e2766"],
    "--color-bg-table-row-selected": ["#ffdbe7", "#42245f"],
    "--color-bg-table-row-selected-hover": ["#ffcfdf", "#4f2b70"],
    "--color-bg-overlay": ["#2b155280", "#0a0820b8"],
    "--color-fg-default": ["#2b1552", "#f3eeff"],
    "--color-fg-muted": ["#5d4480", "#bfb3e8"],
    "--color-fg-subtle": ["#6a5189", "#ab9ed9"],
    "--color-fg-disabled": ["#85709c", "#8e82c4"],
    "--color-border-default": ["#a98bbd", "#6a5bbd"],
    "--color-border-subtle": ["#e0c3d6", "#3d3480"],
    "--color-border-faint": ["#ead2de", "#2f2863"],
    "--color-border-table-cell": ["#eed9e4", "#322a69"],
    // 채운 면은 라이트에서도 노을의 주황이다.
    "--color-primary": "#ff7a59",
    "--color-primary-hover": "#ffab3d",
    "--color-primary-active": ["#ffab3d", "#ffd75e"],
    "--color-fg-on-primary": "#1d0b38",
    "--color-primary-indicator": ["#e0366f", "#ff7a59"],
    "--color-fg-accent": ["#b01c56", "#ff9f86"],
    "--color-primary-fg": ["#b01c56", "#ff9f86"],
    "--color-neutral-subtle": ["#f7f2fc", "#221c4c"],
    "--color-primary-subtle": ["#ffe0e9", "#42245f"],
    "--color-primary-border": ["#f08aae", "#9a3f8c"],
    // 포커스만 청록이다. 노을과 보라 어디에서도 섞이지 않는다.
    "--color-focus-primary": ["#0b7690", "#4fe3f2"],
    "--color-focus-primary-soft": ["#0b7690", "#4fe3f2"],
    "--color-focus-danger": ["#cf1f3a", "#ff7d8a"],
    "--color-error": ["#cf1f3a", "#d3233d"],
    "--color-error-hover": ["#b01830", "#ba1c34"],
    "--color-error-active": ["#92132a", "#9c162b"],
    "--color-fg-on-error": "#ffffff",
    "--color-bg-toast": ["#2b1552", "#2e2768"],
    "--color-fg-toast": ["#fff5fa", "#f3eeff"],
    "--color-bg-tooltip": ["#2b1552", "#f3eeff"],
    "--color-fg-tooltip": ["#fff5fa", "#1d0b38"],
    "--color-chart-1": ["#e0366f", "#ff7a59"],
    "--color-chart-2": ["#0a8aa6", "#4fe3f2"],
    "--color-chart-3": ["#7a3fc0", "#a98bff"],
    "--color-chart-4": ["#b36a00", "#ffd75e"],
    "--color-chart-5": ["#0a5c32", "#4fe0a4"],
    "--color-chart-6": ["#701a66", "#e06bd0"],
    "--chart-line-width": "2.5px",
    "--shadow-control-src": FLAT,
    "--shadow-surface-src": FLAT,
    "--shadow-overlay-src": FLAT,
    "--shadow-tooltip-src": FLAT,
    "--slider-track-height": "10px",
    "--slider-mark-height": "20px",
    "--slider-track-rest": ["#e8cfdc", "#362d72"],
    "--slider-thumb-width": "22px",
    "--slider-thumb-height": "22px",
    "--slider-thumb-radius": "999px",
    "--scrollbar-radius": "0",
    "--scrollbar-thumb": ["#a98bbd", "#6a5bbd"],
    "--scrollbar-thumb-hover": ["#8a63a8", "#8f7fe0"],
    "--scrollbar-track": ["#f6e3ec", "#15112f"],
  },
  components: STYLES,
  // 하나라도 모르는 브라우저와 고대비에는 위의 색과 모양만 쓴다.
  css: `${PROPERTIES}
${SCROLL_PROPERTIES}
@supports (width: round(up, 1px, 1px)) and (color: color-mix(in oklch, red, red)) and (mask-clip: no-clip) {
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
@media (prefers-reduced-motion: no-preference) {
${LIGHT_KEYFRAMES}
${PRESS_KEYFRAMES}
${FIELD_KEYFRAMES}
${FLOAT_KEYFRAMES}
${DATE_KEYFRAMES}
${WAIT_KEYFRAMES}
${SCROLL_KEYFRAMES}
${SCROLL_MOTION}
}
}
}`,
});
