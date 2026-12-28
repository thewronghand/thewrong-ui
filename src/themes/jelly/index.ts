import { defineTheme, type StyleRule } from "@/theme";

import { DRAG, DRAG_KEYFRAMES, DRAG_MOTION } from "./drag";
import { REST } from "./drops";
import { FLOAT, FLOAT_KEYFRAMES, FLOAT_MOTION } from "./float";
import { CURVES, KEYFRAMES, PROPERTIES } from "./motion";
import { PICK, PICK_MOTION } from "./pick";

type Pair = [light: string, dark: string];

const PINK: Pair = ["#f3bcc6", "#e3a0ae"];
/** 분홍 위의 글자. 분홍이 두 모드 모두 밝아 하나로 쓴다. */
const INK = "#4b1c29";

const tint = (color: string, amount: number, base = "transparent") => `color-mix(in oklab, ${color} ${amount}%, ${base})`;
const FG = "var(--color-fg-default)";
const SURFACE = "var(--color-bg-surface)";
/** 메뉴처럼 화면 가까이에 뜨는 패널. */
const PANEL_SHADOW: Pair = [`0 0 0 1px ${tint(FG, 5)}, 0 14px 36px -10px #3a16202e, 0 2px 6px #3a16200d`, "0 0 0 1px #ffffff0f, 0 16px 36px -10px #00000080"];
const panel = (style: StyleRule = {}) => ({ base: { borderColor: "transparent", borderRadius: "20px", boxShadow: PANEL_SHADOW, "--color-bg-surface": ["#ffffff", "#2f282b"] as Pair, ...style } });
const item = { base: { alignItems: "center", minHeight: "38px", borderRadius: "14px", padding: "8px 12px" } };
const FILLED = {
  "appearance:outlined": { fontWeight: "600" },
  "appearance:transparent": { fontWeight: "600" },
  "appearance:filled": { fontWeight: "600", ":hover": { filter: "saturate(1.12) brightness(0.985)" }, ":disabled": { backgroundColor: tint(FG, 4) } },
  "variant:secondary appearance:filled": { backgroundColor: tint("var(--color-primary)", 26) },
  "variant:tertiary appearance:filled": { backgroundColor: tint(FG, 7), color: FG },
  "variant:danger appearance:filled": { backgroundColor: tint("var(--color-error)", 14), color: "var(--color-error-fg)" },
} as const;
const CLOSE = { base: { borderRadius: "12px", padding: "6px", backgroundColor: tint(FG, 6) } };

/** 우유 푸딩처럼 무광인 연분홍. 누르면 납작해졌다가 출렁이고 가장자리에서 방울이 튄다. 방울의 양은 `--splash-drops`로 정한다. */
export const jelly = defineTheme({
  name: "jelly",
  accent: PINK,
  neutral: "#8b8184",
  error: "#c8433f",
  radius: 15,
  font: '"Pretendard Variable", "Apple SD Gothic Neo", sans-serif',
  tokens: {
    "--splash-drops": "1",
    "--color-fg-on-primary": INK,
    "--color-primary-hover": PINK,
    "--color-primary-active": PINK,
    "--color-primary-fg": ["#8f3a50", "#f3b9c5"],
    "--color-bg-page": ["#faf7f6", "#181516"],
    "--color-bg-surface": ["#ffffff", "#231e20"],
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
  components: {
    button: FILLED,
    "icon-button": FILLED,
    rating: { base: { "--color-warning": "var(--color-primary)", "--color-border-default": tint(FG, 18) } },
    "segmented-control": { base: { borderColor: "transparent", backgroundColor: tint(FG, 7, SURFACE) } },
    "segmented-control-indicator": { base: { backgroundColor: "var(--color-primary)" } },
    "segmented-control-option": { base: { ":checked": { color: "var(--color-fg-on-primary)" } } },
    // 끝을 모르는 막대의 빗금은 진한 글자색으로 그려진다. 몸통과 같은 색으로 바꿔 옅은 바탕 위의 분홍 빗금으로 만든다.
    "progress-bar": { base: { "--color-primary-fg": "var(--color-primary)" } },
    progress: { base: { backgroundColor: REST } },
    "level-meter": { base: { height: "30px", gap: "3px" } },

    menu: panel({ padding: "6px" }),
    "menu-item": item,
    "menu-separator": { base: { margin: "6px 12px" } },
    select: {
      "variant:box": { borderColor: "transparent", backgroundColor: tint(FG, 7, SURFACE), fontWeight: "500", ":focus-visible": { borderColor: "var(--color-focus-primary)", boxShadow: "0 0 0 1px var(--color-focus-primary)" } },
      "variant:box open": { backgroundColor: tint("var(--color-primary)", 34, SURFACE) },
      "variant:box invalid": { borderColor: "var(--color-error)" },
    },
    "select-panel": panel(),
    "select-list": { base: { padding: "6px" } },
    "select-option": item,
    popover: panel(),
    tooltip: { base: { borderRadius: "13px", padding: "7px 12px", fontSize: "13px", fontWeight: "600" } },

    // 토스트의 색은 ActionToast와 함께 쓰므로 토스트에만 적는다.
    toast: {
      base: {
        "--color-bg-toast": "var(--color-primary)",
        "--color-fg-toast": "var(--color-fg-on-primary)",
        "--color-fg-toast-muted": tint("var(--color-fg-toast)", 45),
        "--color-fg-toast-hover": "var(--color-fg-toast)",
        width: "fit-content",
        maxWidth: "calc(100vw - 32px)",
        borderRadius: "20px",
        padding: "10px 14px 10px 16px",
        fontWeight: "600",
        boxShadow: "0 12px 28px -12px #3a162066",
      },
      "type:error": { "--color-bg-toast": tint("var(--color-error)", 56, "#fff"), "--color-fg-toast": "#3d0f12" },
    },
    "toast-icon": { base: { color: "inherit" } },
    "toast-message": { base: { fontSize: "14px" } },

    modal: { base: { borderRadius: "26px" } },
    drawer: { base: { borderTopLeftRadius: "26px", borderBottomLeftRadius: "26px", boxShadow: "var(--shadow-overlay-src)" } },
    "drawer-header": { base: { borderBottomColor: "transparent", paddingTop: "18px" } },
    "bottom-sheet": { base: { borderTopLeftRadius: "28px", borderTopRightRadius: "28px" } },
    "bottom-sheet-handle": { base: { width: "44px", height: "6px" } },
    "modal-close": CLOSE,
    "drawer-close": CLOSE,
    "bottom-sheet-close": CLOSE,
  },
  // 하나라도 모르는 브라우저와 고대비에는 위의 모양만 쓴다. 상태를 그리는 식이 반만 읽히면 켠 것이 꺼져 보인다.
  css: `${PROPERTIES}
${KEYFRAMES}
${DRAG_KEYFRAMES}
${FLOAT_KEYFRAMES}
@supports (scale: mod(1, 1)) and (scale: exp(1)) and (transition-timing-function: linear(0, 1)) and (color: oklch(from red l c h)) {
@media (forced-colors: none) {
${PICK}
${DRAG}
${FLOAT}
@media (prefers-reduced-motion: no-preference) {
${CURVES}
${PICK_MOTION}
${DRAG_MOTION}
${FLOAT_MOTION}
}
}
}`,
});
