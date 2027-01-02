import { defineTheme } from "@/theme";

import { FIELD_RULES } from "./field";
import { FLOAT, FLOAT_INK, FLOAT_INK_MOTION, FLOAT_KEYFRAMES, FLOAT_MOTION, FLOAT_PLAIN } from "./float";
import { GROUND } from "./ground";
import { BLUE, INK, over, PAPER, PINK, PROPERTIES, TONES } from "./ink";
import { LIST, LIST_INK, LIST_STILL } from "./list";
import { PICK_INK, PICK_RULES } from "./pick";
import { PRESS, PRESS_INK, PRESS_KEYFRAMES, PRESS_MOTION, PRESS_STILL } from "./press";
import { SCROLL_KEYFRAMES, SCROLL_MOTION, SCROLL_PROPERTIES } from "./scroll";
import { WAIT, WAIT_INK, WAIT_KEYFRAMES, WAIT_MOTION } from "./wait";

const PURPLE: [string, string] = [over("light"), over("dark")];
const ON_PURPLE: [string, string] = ["#fafafc", "#1c1b30"];
const FLAT = "0 0 #0000";
const tone = (name: keyof (typeof TONES)["light"]): [string, string] => [TONES.light[name], TONES.dark[name]];
const paper = (step: 0 | 1 | 2): [string, string] => [PAPER.light[step], PAPER.dark[step]];

/** 점은 `data:` 주소의 필터로 그린다. WebKit은 Safari 27.3부터 되고, 같은 버전에 `corner-shape`가 들어왔다. 뒤의 둘은 저마다 Chromium과 Firefox만 안다. 필터를 모르는 WebKit에서 점을 그리면 판이 까맣게 남는다. */
const CAN_DOT = "(corner-shape: round) or (app-region: drag) or (-moz-orient: inline)";

/** 리소그래프 인쇄 테마. 파랑과 분홍 잉크가 따로 움직이다가 겹치면 보라가 되고, 짙고 옅음은 망점의 크기로 나타난다. */
export const riso = defineTheme({
  name: "riso",
  accent: [BLUE.light, BLUE.dark],
  neutral: ["#77808c", "#7d7f9c"],
  success: ["#2f8468", "#7cc4a4"],
  error: ["#c9453f", "#ea8c82"],
  radius: "none",
  font: '"Pretendard Variable", "Apple SD Gothic Neo", sans-serif',
  tokens: {
    "--motion-track": "1",
    "--color-bg-page": paper(0),
    "--color-bg-surface": paper(1),
    "--color-bg-subtle": paper(2),
    "--color-bg-disabled": paper(2),
    "--color-bg-muted": ["#d3d7e0", "#37365a"],
    "--color-bg-faint": [PAPER.light[0], "#201f36"],
    "--color-bg-table-header": paper(0),
    "--color-bg-overlay": ["#28245a59", "#0a0916a6"],
    "--color-fg-default": ["#264a78", "#d3e2f0"],
    "--color-fg-muted": ["#3d5b84", "#a5bbd3"],
    "--color-fg-subtle": ["#405c81", "#94abc6"],
    "--color-fg-disabled": ["#5c738e", "#7787a6"],
    "--color-fg-on-primary": ON_PURPLE,
    "--color-primary-fg": ["#315f9b", "#a2c5e8"],
    "--color-focus-primary": PURPLE,
    "--color-border-default": ["#7f9cc0", "#5f769f"],
    "--color-border-subtle": ["#a5b9d2", "#4b5f84"],
    "--color-border-table-cell": ["#a5b9d266", "#4b5f8466"],
    "--color-border-table-header": ["#a5b9d266", "#4b5f8466"],
    "--color-warning": [PINK.light, "#ad5480"],
    "--color-fg-on-warning": ["#2a2560", "#ffffff"],
    "--color-warning-fg": ["#7a5a12", "#e0bf78"],
    "--color-warning-border": ["#b8913f", "#8f7440"],
    "--color-info": ["#23808f", "#7cc3cf"],
    "--color-fg-on-info": ["#ffffff", "#1c1b30"],
    "--color-info-fg": ["#1c6875", "#93d0da"],
    "--color-info-subtle": ["#e2f0f2", "#1d3843"],
    "--color-info-border": ["#23808f", "#4f8f9b"],
    "--color-bg-tooltip": PURPLE,
    "--color-fg-tooltip": ON_PURPLE,
    "--color-bg-toast": PURPLE,
    "--color-fg-toast": ON_PURPLE,
    "--color-fg-toast-muted": ["#fafafcc2", "#1c1b30b3"],
    "--color-fg-toast-hover": ["#ffffff", "#000000"],
    "--color-toast-tone-success": tone("success"),
    "--color-toast-tone-danger": tone("danger"),
    "--color-toast-tone-warning": tone("warning"),
    "--color-toast-tone-info": tone("info"),
    "--color-chart-1": [BLUE.light, BLUE.dark],
    "--color-chart-2": ["#d9527f", "#c96a95"],
    "--color-chart-3": [PURPLE[0], "#ead6ee"],
    "--color-chart-6": ["#00957c", "#5fe6c4"],
    "--scrollbar-radius": "0",
    "--scrollbar-thumb": [`var(--riso-over, ${PURPLE[0]})`, `var(--riso-over, ${PURPLE[1]})`],
    "--radius-level-meter": "0px",
    "--slider-track-height": "10px",
    "--slider-track-radius": "0px",
    "--slider-mark-height": "20px",
    "--slider-thumb-width": "22px",
    "--slider-thumb-height": "28px",
    "--slider-thumb-radius": "0px",
    "--shadow-control-src": FLAT,
    "--shadow-overlay-src": FLAT,
    "--shadow-tooltip-src": FLAT,
    "--shadow-surface-src": FLAT,
  },
  components: {
    button: { base: { fontWeight: "650" } },
    "card-title": { base: { color: "var(--color-primary-fg)", fontWeight: "800", letterSpacing: "-0.025em" } },
    // 라이트의 읽기 전용 바탕에서는 기본 색이 묻힌다.
    "input-step-button": { base: { ":disabled": { color: "var(--color-border-subtle)" } } },
    "number-input-button": { base: { ":disabled": { color: "var(--color-border-subtle)" } } },
  },
  // 색을 섞지 못하는 브라우저와 고대비에는 위의 색과 각진 모양만 쓴다.
  css: `${PROPERTIES}
${SCROLL_PROPERTIES}
@supports (color: color(from red srgb r g b)) and (color: color-mix(in srgb, red, red)) {
@media (forced-colors: none) {
${INK}
${PRESS}
${LIST}
${PICK_RULES}
${FIELD_RULES}
${FLOAT}
${WAIT}
${GROUND}
@supports ${CAN_DOT} {
${PRESS_INK}
${LIST_INK}
${PICK_INK}
${FLOAT_INK}
${WAIT_INK}
}
@media (prefers-reduced-motion: reduce) {
${PRESS_STILL}
${LIST_STILL}
}
@media (prefers-reduced-motion: no-preference) {
${PRESS_KEYFRAMES}
${FLOAT_KEYFRAMES}
${WAIT_KEYFRAMES}
${SCROLL_KEYFRAMES}
${SCROLL_MOTION}
${PRESS_MOTION}
${FLOAT_MOTION}
${WAIT_MOTION}
@supports ${CAN_DOT} {
${FLOAT_INK_MOTION}
}
@supports not (${CAN_DOT}) {
${FLOAT_PLAIN}
}
}
}
}`,
});
