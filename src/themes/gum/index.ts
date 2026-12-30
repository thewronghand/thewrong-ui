import { defineTheme } from "@/theme";

import { BLUE, COLORS, EDGE, FACE_COLOR, ORANGE, PINK, RED, SURFACE, TEAL } from "./colors";
import { FLOAT } from "./float";
import { LIFT } from "./lift";
import { KEYFRAMES } from "./motion";
import { PARTS } from "./parts";
import { STYLES } from "./styles";

const NO_SHADOW = "0 0 #0000";

/** 종이색 바탕에 1px 검은 선. 누를 것은 올리면 그림자를 남기고 떠오르고, 고르면 분홍으로 내려앉는다. */
export const gum = defineTheme({
  name: "gum",
  accent: PINK,
  neutral: "#7a7a75",
  success: TEAL,
  warning: ORANGE,
  error: RED,
  info: BLUE,
  radius: 4,
  text: { base: 16 },
  font: '"Schibsted Grotesk Variable", "Wanted Sans Variable", "Apple SD Gothic Neo", sans-serif',
  tokens: {
    ...COLORS,
    "--radius-surface": "4px",
    "--radius-toast": "4px",
    "--radius-tooltip": "4px",
    "--radius-checkbox": "6px",
    "--shadow-control-src": NO_SHADOW,
    "--shadow-surface-src": NO_SHADOW,
    "--shadow-overlay-src": NO_SHADOW,
    "--shadow-tooltip-src": NO_SHADOW,
    "--spacing-control-small": "40px",
    "--spacing-control-medium": "48px",
    "--spacing-control-large": "56px",
    "--spacing-control-pad-medium": "16px",
    "--spacing-control-pad-large": "28px",
    "--text-control-medium": "16px",
    "--text-control-large": "18px",
    "--chart-line-width": "3px",
    "--slider-track-height": "10px",
    "--slider-thumb-width": "24px",
    "--slider-thumb-height": "24px",
    "--slider-track-filled": "var(--color-primary)",
    "--slider-track-rest": SURFACE,
    "--slider-mark-height": "20px",
    "--slider-thumb-background": "#ffffff",
    "--slider-thumb-border": EDGE,
    "--scrollbar-size": "14px",
    "--scrollbar-radius": "0px",
    "--scrollbar-thumb": ["#ffffff", "#383836"],
    "--scrollbar-thumb-hover": "var(--color-primary)",
    "--scrollbar-track": ["#f4f4f0", "#242423"],
  },
  components: STYLES,
  css: `${KEYFRAMES}
@supports (color: oklch(from red l c h)) { ${FACE_COLOR} }
${PARTS}
${LIFT}
${FLOAT}`,
});
