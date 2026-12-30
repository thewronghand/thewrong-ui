import { defineTheme } from "@/theme";

import { CHOOSE, CHOOSE_MOTION } from "./choose";
import { COLORS, INK, PINK, SPEECH, SPEECH_COLORS } from "./colors";
import { DRAG, DRAG_KEYFRAMES, DRAG_MOTION } from "./drag";
import { FIELD, FIELD_KEYFRAMES, FIELD_MOTION } from "./field";
import { FLOAT, FLOAT_KEYFRAMES, FLOAT_MOTION } from "./float";
import { CURVES, KEYFRAMES, PROPERTIES, TRACE } from "./motion";
import { PICK, PICK_MOTION } from "./pick";
import { REVEAL, REVEAL_KEYFRAMES, REVEAL_MOTION } from "./reveal";
import { SCROLL, SCROLL_MOTION, THUMB_COLOR, THUMB_HOVER } from "./scroll";
import { STYLES } from "./styles";

/** 우유 푸딩처럼 무광인 연분홍. 누르면 납작해졌다가 출렁이고 가장자리에서 방울이 튄다. 방울의 양은 `--splash-drops`로 정한다. */
export const jelly = defineTheme({
  name: "jelly",
  accent: PINK.base,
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
    "--color-primary-hover": PINK.hover,
    "--color-primary-active": PINK.active,
    "--color-primary-fg": ["#8f3a50", "#f3b9c5"],
    ...COLORS,
    "--color-bg-overlay": ["#2a121a5c", "#0c0709a8"],
    "--color-bg-handle": "var(--color-primary)",
    "--color-bg-tooltip": SPEECH.face,
    "--color-fg-tooltip": SPEECH.text,
    "--shadow-overlay-src": "0 24px 60px -20px #2a121a66",
    "--slider-track-height": "12px",
    "--slider-thumb-width": "24px",
    "--slider-thumb-height": "24px",
    "--radius-level-meter": "6px",
    "--scrollbar-size": "10px",
    "--scrollbar-thumb": THUMB_COLOR,
    "--scrollbar-thumb-hover": THUMB_HOVER,
  },
  components: STYLES,
  // 하나라도 모르는 브라우저와 고대비에는 위의 모양만 쓴다. 상태를 그리는 식이 반만 읽히면 켠 것이 꺼져 보인다.
  css: `${PROPERTIES}
${TRACE.properties}
${KEYFRAMES}
${DRAG_KEYFRAMES}
${FLOAT_KEYFRAMES}
${FIELD_KEYFRAMES}
${REVEAL_KEYFRAMES}
@supports (color: oklch(from red l c h)) {
${SPEECH_COLORS}
}
@supports (scale: mod(1, 1)) and (scale: exp(1)) and (transition-timing-function: linear(0, 1)) and (color: oklch(from red l c h)) {
@media (forced-colors: none) {
${PICK}
${DRAG}
${FLOAT}
${FIELD}
${CHOOSE}
${REVEAL}
${SCROLL}
@media (prefers-reduced-motion: no-preference) {
${CURVES}
${PICK_MOTION}
${DRAG_MOTION}
${FLOAT_MOTION}
${FIELD_MOTION}
${CHOOSE_MOTION}
${REVEAL_MOTION}
${SCROLL_MOTION}
}
}
}`,
});
