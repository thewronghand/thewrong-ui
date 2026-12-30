import { defineTheme } from "@/theme";

import { FIELD, FIELD_MOTION } from "./field";
import { FLOAT, FLOAT_MOTION } from "./float";
import { GROUND } from "./ground";
import { LIST, LIST_MOTION } from "./list";
import { IMAGES, KEYFRAMES, PROPERTIES, TRACE } from "./motion";
import { PICK, PICK_MOTION } from "./pick";
import { PRESS, PRESS_MOTION } from "./press";
import { SCROLL_MOTION } from "./scroll";
import { STYLES } from "./styles";

/** 가지색의 각진 테마. 채워지는 면과 움직임을 제자리에서 켜지고 꺼지는 4px 칸으로 그린다. */
export const dither = defineTheme({
  name: "dither",
  accent: ["#5a4480", "#b7a1de"],
  neutral: "#7b7285",
  success: "#16877a",
  warning: "#d98e04",
  error: "#c9453a",
  info: "#0e8ab0",
  radius: "none",
  text: { base: 15 },
  motion: "fast",
  font: '"Pretendard Variable", "Apple SD Gothic Neo", sans-serif',
  tokens: {
    "--motion-track": "1",
    // 카드에 외곽선도 무늬도 없으므로 바탕을 조금 더 짙게 해 면의 경계를 드러낸다.
    "--color-bg-page": ["#f1edf8", "#19171b"],
    // 옅은 오류의 테두리로는 링이 묻힌다.
    "--color-focus-danger": "var(--color-fg-danger)",
    "--color-bg-table-row-odd": ["#f8f6fc", "#211f23"],
    "--radius-circle": "0px",
    // 떠 있는 것의 그림자는 번지지 않고 한 칸씩 두 단으로 옅어진다.
    "--shadow-overlay-src": ["4px 4px 0 #2d1f4a38, 8px 8px 0 #2d1f4a1f", "4px 4px 0 #0000008c, 8px 8px 0 #00000052"],
    "--shadow-tooltip-src": "var(--shadow-overlay-src)",
    "--scrollbar-radius": "0",
    "--radius-level-meter": "0px",
    "--slider-track-height": "8px",
    "--slider-track-radius": "0px",
    "--slider-track-filled": "var(--color-primary-indicator)",
    "--slider-track-rest": "var(--color-bg-muted)",
    "--slider-mark-height": "20px",
    "--slider-thumb-width": "8px",
    "--slider-thumb-height": "24px",
    "--slider-thumb-radius": "0px",
    "--slider-thumb-background": "var(--color-primary-indicator)",
    "--slider-thumb-border": "var(--color-primary-indicator)",
  },
  components: STYLES,
  conditions: [{ when: { pointer: "coarse" }, text: { base: 16 } }],
  // 하나라도 모르는 브라우저와 고대비에는 위의 모양만 쓴다. 상태를 그리는 식이 반만 읽히면 켠 것이 꺼져 보인다.
  css: `${PROPERTIES}
${TRACE.properties}
${KEYFRAMES}
@supports (width: round(up, 1px, 1px)) and (mask-composite: exclude) and (color: light-dark(red, red)) and (color: oklch(from color-mix(in srgb, red, red) round(1 - l, 1) c h)) {
@media (forced-colors: none) {
${IMAGES}
${PRESS}
${PICK}
${FLOAT}
${LIST}
${FIELD}
${GROUND}
@media (prefers-reduced-motion: no-preference) {
${PRESS_MOTION}
${PICK_MOTION}
${FLOAT_MOTION}
${LIST_MOTION}
${FIELD_MOTION}
${SCROLL_MOTION}
}
}
}`,
});
