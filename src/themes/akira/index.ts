import { defineTheme } from "@/theme";

import { DATES, DATES_KEYFRAMES, DATES_MOTION } from "./dates";
import { FIELD, FIELD_MOTION } from "./field";
import { FLOAT, FLOAT_MOTION, FLOAT_WATCH } from "./float";
import { COLORS } from "./images";
import { INKS, TOKENS } from "./ink";
import { MARKS } from "./marks";
import { GROUND, INK, KEYFRAMES, PROPERTIES } from "./parts";
import { PICK, PICK_MOTION } from "./pick";
import { PRESS, PRESS_KEYFRAMES, PRESS_MOTION } from "./press";
import { SCROLL, SCROLL_MOTION, TRACE } from "./scroll";
import { SHAPE, STYLES } from "./styles";
import { WAIT, WAIT_KEYFRAMES, WAIT_MOTION, WAIT_STILL } from "./wait";

const FLAT = "0 0 #0000";
const FONT = '"Archivo Variable", "Akira Wide", "Pretendard Variable", "Apple SD Gothic Neo", sans-serif';

/** 두 색 테마. 바탕에 잉크 하나뿐이라 상태는 채운 정도로 가르고, 모든 움직임은 길이가 다른 가로줄(꼬리빛)이나 지지직거리는 노이즈다. */
export const akira = defineTheme({
  name: "akira",
  accent: [COLORS.light.ink, COLORS.dark.ink],
  neutral: ["#7d6a71", "#7d6a71"],
  radius: "none",
  font: { body: '"Pretendard Variable", "Apple SD Gothic Neo", sans-serif', display: FONT, control: FONT },
  tokens: {
    ...TOKENS,
    "--motion-track": "1",
    "--shadow-control-src": FLAT,
    "--shadow-surface-src": FLAT,
    "--shadow-overlay-src": FLAT,
    "--shadow-tooltip-src": FLAT,
    "--slider-track-height": "14px",
    "--slider-track-radius": "0px",
    "--slider-mark": INK,
    "--slider-mark-height": "26px",
    "--slider-thumb-width": "14px",
    "--slider-thumb-height": "30px",
    "--slider-thumb-radius": "0px",
    "--slider-thumb-background": INK,
    "--slider-thumb-border": GROUND,
    "--slider-track-filled": INK,
    "--slider-track-rest": GROUND,
    "--radius-level-meter": "0px",
    "--scrollbar-size": "12px",
    "--scrollbar-radius": "0",
    "--scrollbar-thumb": INK,
    "--chart-line-width": "3px",
  },
  components: STYLES,
  // 가림막을 겹치지 못하는 브라우저와 고대비에는 위의 색과 모양만 쓴다.
  css: `${PROPERTIES}
${TRACE.properties}
${INKS}
${SHAPE}
@supports (mask-composite: subtract) and (width: 1cqi) and (color: color-mix(in srgb, red, red)) {
@media (forced-colors: none) {
${MARKS}
${PRESS}
${PICK}
${FIELD}
${DATES}
${FLOAT}
${WAIT}
${SCROLL}
@media (prefers-reduced-motion: reduce) {
${WAIT_STILL}
/* 전환을 모두 끈다. 면은 바로 뒤집히는데 글자색만 천천히 따라오면 그동안 면에 묻힌다. 꼬리빛도 커서를 따라가지 않고 가운데에 머문다. */
[data-ui]:theme, [data-ui] svg:theme, [data-ui]:theme::before, [data-ui]:theme::after { transition: none !important; }
[data-ui]:theme { --track-pointer: 0 !important; }
}
@media (prefers-reduced-motion: no-preference) {
${KEYFRAMES}
${PRESS_KEYFRAMES}
${DATES_KEYFRAMES}
${WAIT_KEYFRAMES}
${TRACE.keyframes}
${PRESS_MOTION}
${PICK_MOTION}
${FIELD_MOTION}
${DATES_MOTION}
${FLOAT_MOTION}
${WAIT_MOTION}
@supports (animation-timeline: scroll()) and (width: calc(1px * log(2, 2))) {
${SCROLL_MOTION}
${FLOAT_WATCH}
}
}
}
}`,
});
