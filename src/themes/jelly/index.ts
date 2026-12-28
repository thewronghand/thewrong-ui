import { defineTheme } from "@/theme";

import { CHOOSE, CHOOSE_MOTION } from "./choose";
import { COLORS, ON_PINK, type Pair } from "./colors";
import { DRAG, DRAG_KEYFRAMES, DRAG_MOTION } from "./drag";
import { FIELD, FIELD_KEYFRAMES, FIELD_MOTION } from "./field";
import { FLOAT, FLOAT_KEYFRAMES, FLOAT_MOTION } from "./float";
import { CURVES, KEYFRAMES, PROPERTIES } from "./motion";
import { PICK, PICK_MOTION } from "./pick";
import { REVEAL, REVEAL_KEYFRAMES, REVEAL_MOTION } from "./reveal";
import { STYLES } from "./styles";

const PINK: Pair = ["#f3bcc6", "#e3a0ae"];
/** 마우스를 올리면 한 단계, 누르면 두 단계 진해진다. 움직임을 줄인 화면에서는 이 색이 누른 것을 알리는 전부다. */
const DEEPER: Record<"hover" | "active", Pair> = { hover: ["#eca4b2", "#eebac5"], active: ["#e491a2", "#cf8898"] };
/** 분홍 위의 글자. 분홍이 두 모드 모두 밝아 하나로 쓴다. */
const INK = "#4b1c29";

/** 우유 푸딩처럼 무광인 연분홍. 누르면 납작해졌다가 출렁이고 가장자리에서 방울이 튄다. 방울의 양은 `--splash-drops`로 정한다. */
export const jelly = defineTheme({
  name: "jelly",
  accent: PINK,
  neutral: "#8b8184",
  success: "#7fb069",
  warning: "#e0a53a",
  error: "#c8433f",
  info: "#8494d4",
  radius: 15,
  font: '"Pretendard Variable", "Apple SD Gothic Neo", sans-serif',
  tokens: {
    "--motion-track": "1",
    "--splash-drops": "1",
    "--color-fg-on-primary": INK,
    "--color-primary-hover": DEEPER.hover,
    "--color-primary-active": DEEPER.active,
    "--color-primary-fg": ["#8f3a50", "#f3b9c5"],
    ...COLORS,
    "--color-bg-overlay": ["#2a121a5c", "#0c0709a8"],
    "--color-bg-handle": "var(--color-primary)",
    "--color-bg-tooltip": "var(--color-primary)",
    "--color-fg-tooltip": "var(--color-fg-on-primary)",
    "--shadow-overlay-src": "0 24px 60px -20px #2a121a66",
    "--slider-track-height": "12px",
    "--slider-thumb-width": "24px",
    "--slider-thumb-height": "24px",
    "--radius-level-meter": "6px",
  },
  components: STYLES,
  // 하나라도 모르는 브라우저와 고대비에는 위의 모양만 쓴다. 상태를 그리는 식이 반만 읽히면 켠 것이 꺼져 보인다.
  css: `${PROPERTIES}
${ON_PINK}
${KEYFRAMES}
${DRAG_KEYFRAMES}
${FLOAT_KEYFRAMES}
${FIELD_KEYFRAMES}
${REVEAL_KEYFRAMES}
@supports (scale: mod(1, 1)) and (scale: exp(1)) and (transition-timing-function: linear(0, 1)) and (color: oklch(from red l c h)) {
@media (forced-colors: none) {
${PICK}
${DRAG}
${FLOAT}
${FIELD}
${CHOOSE}
${REVEAL}
@media (prefers-reduced-motion: no-preference) {
${CURVES}
${PICK_MOTION}
${DRAG_MOTION}
${FLOAT_MOTION}
${FIELD_MOTION}
${CHOOSE_MOTION}
${REVEAL_MOTION}
}
}
}`,
});
