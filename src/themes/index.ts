import { defineTheme } from "@/theme";

import { lineIcons } from "./line-icons";

const SANS = 'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"';
const ROUNDED = `ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", ${SANS}`;
const SERIF = 'ui-serif, "Iowan Old Style", Georgia, "Noto Serif KR", serif';
const MONO = '"D2Coding", ui-monospace, "SF Mono", Menlo, Consolas, "Noto Sans Mono CJK KR", monospace';

/** 에스프레소 버튼과 벌꿀색 면, 크림색 바탕. 따뜻하고 가벼운 서비스에 맞는다. */
export const honey = defineTheme({
  name: "honey",
  accent: ["#3d2b1a", "#ffcf5c"],
  neutral: "#a08c6c",
  success: "#2f8f5b",
  warning: "#e08a1e",
  error: "#d1453b",
  info: "#3b7fc4",
  radius: 14,
  font: { display: `"Jua", ${ROUNDED}` },
  icons: lineIcons(2.25, "round"),
  tokens: {
    "--color-bg-page": ["#fffbf2", "#191613"],
    "--color-primary-subtle": ["#ffe08a", "#4a3c1c"],
    "--color-button-secondary-hover": ["#f5c8424d", "#ffcf5c26"],
    "--color-button-secondary-active": ["#f5c84280", "#ffcf5c40"],
  },
  components: {
    // 주아체는 굵기가 하나라, 브라우저가 억지로 두껍게 그리지 않게 한다.
    heading: { base: { fontSynthesis: "none" } },
    "card-title": { base: { fontFamily: "var(--font-display)", fontSize: "var(--text-lg)", fontSynthesis: "none" } },
    "modal-title": { base: { fontFamily: "var(--font-display)", fontSynthesis: "none" } },
    button: { base: { fontWeight: "600" } },
    card: {
      base: { boxShadow: ["0 1px 2px #3d2b1a0d, 0 10px 28px #3d2b1a0f", "none"] },
      "variant:outlined": { borderColor: "var(--color-border-faint)" },
    },
  },
});

/** 짙은 숲색과 따뜻한 흰 바탕, 명조 제목. 글이 많은 화면에 맞는다. */
export const moss = defineTheme({
  name: "moss",
  accent: ["#2c5540", "#a5cdb0"],
  neutral: "#858b7c",
  success: "#3c8a57",
  warning: "#c98a1b",
  error: "#bf4a3a",
  info: "#3d7a94",
  radius: 8,
  font: { display: `"Hahmlet Variable", ${SERIF}` },
  text: { ratio: 1.22 },
  components: {
    "card-title": { base: { fontFamily: "var(--font-display)", fontSize: "var(--text-lg)" } },
    "modal-title": { base: { fontFamily: "var(--font-display)" } },
    card: { "variant:elevated": { boxShadow: ["0 1px 2px #1f2a231a, 0 6px 16px #1f2a230f", "0 6px 16px #00000066"] } },
  },
});

/** 검정과 흰색, 각진 모서리, 굵은 선. 내용의 색을 방해하지 않는다. */
export const ink = defineTheme({
  name: "ink",
  accent: ["#111111", "#f2f2f2"],
  neutral: "#808080",
  success: "#1f8a4c",
  warning: "#c77700",
  error: "#c8281e",
  info: "#3a5ccc",
  radius: "none",
  motion: "fast",
  icons: lineIcons(1.75, "square"),
  tokens: {
    "--color-border-subtle": ["#c9c9c9", "#4a4a4a"],
    "--shadow-control-src": "0 0 #0000",
    "--shadow-surface-src": "0 0 #0000",
  },
  components: {
    button: { base: { fontWeight: "600", letterSpacing: "0.01em" } },
    card: {
      "variant:outlined": { borderColor: ["#111111", "#f2f2f2"] },
      "variant:elevated": { boxShadow: ["4px 4px 0 #111111", "4px 4px 0 #f2f2f2"] },
    },
    badge: { base: { fontWeight: "600" }, "variant:weak": { backgroundColor: "transparent" } },
    modal: { base: { border: "1px solid var(--color-fg-default)" } },
  },
});

/** 거의 흰 바탕에 장미색 하나, 바탕체 제목. 화장품이나 예약처럼 섬세한 인상이 필요한 화면에 맞는다. */
export const blossom = defineTheme({
  name: "blossom",
  accent: ["#c92a5e", "#ffa3be"],
  neutral: "#93858c",
  success: "#2f8f74",
  warning: "#d98a2b",
  error: "#c43c32",
  info: "#6b63c7",
  radius: 12,
  font: { display: `"Gowun Batang", ${SERIF}` },
  text: { ratio: 1.22 },
  motion: 1.2,
  icons: lineIcons(1.75, "round"),
  tokens: { "--color-bg-page": ["#fffcfc", "#171416"] },
  components: {
    "card-title": { base: { fontFamily: "var(--font-display)", fontSize: "var(--text-lg)" } },
    "modal-title": { base: { fontFamily: "var(--font-display)" } },
    card: {
      base: { boxShadow: ["0 1px 2px #4a1f300a, 0 12px 32px #4a1f300f", "none"] },
      "variant:outlined": { borderColor: "var(--color-border-faint)" },
    },
  },
});

/** 남색 바탕에 산호색 상태 표시, 조밀한 글자. 표와 지표가 많은 업무 화면에 맞는다. */
export const harbor = defineTheme({
  name: "harbor",
  accent: ["#17508c", "#4d9be6"],
  neutral: "#54708f",
  success: "#16877a",
  warning: "#d98e04",
  error: "#c9453a",
  info: "#0e8ab0",
  radius: 6,
  text: { base: 15 },
  motion: "fast",
  components: {
    "side-nav-item": { current: { fontWeight: "600" } },
    "table-header-cell": { base: { fontWeight: "600" } },
    card: { "variant:elevated": { boxShadow: ["0 1px 3px #17395c29", "0 1px 3px #00000099"] } },
  },
  conditions: [{ when: { pointer: "coarse" }, text: { base: 16 } }],
});

/** 글자로 그린 터미널 화면(TUI). 대괄호 버튼, 반전된 선택, 선 상자에 제목을 끼운 카드. 개발 도구와 로그 화면에 맞는다. */
export const terminal = defineTheme({
  name: "terminal",
  accent: ["#14713a", "#4ade80"],
  neutral: "#7a827d",
  success: "#2da44e",
  warning: "#d4a017",
  error: ["#c2352b", "#ff7b72"],
  info: "#3b8fd9",
  radius: "none",
  font: MONO,
  text: { base: 15, ratio: 1.12 },
  motion: "none",
  icons: lineIcons(2, "square"),
  tokens: {
    "--color-bg-page": ["#fbfbf8", "#0b0d0c"],
    "--color-bg-surface": ["#fbfbf8", "#0b0d0c"],
    "--color-bg-subtle": ["#efefea", "#1b201d"],
    "--color-bg-disabled": ["#efefea", "#171b19"],
    "--color-bg-toast": ["#26302a", "#1b201d"],
    "--color-border-subtle": ["#b9bfba", "#454d48"],
    "--shadow-control-src": "0 0 #0000",
    "--shadow-surface-src": "0 0 #0000",
    "--shadow-overlay-src": ["8px 8px 0 #0000002e", "8px 8px 0 #4ade8026"],
  },
  components: {
    heading: { "level:1": { "::before": { content: '"# "', color: "var(--color-primary-fg)" } }, "level:2": { "::before": { content: '"## "', color: "var(--color-primary-fg)" } } },
    button: {
      base: { fontWeight: "700" },
      ...Object.fromEntries(
        (["filled", "outlined", "transparent"] as const).map((appearance) => [
          `appearance:${appearance}`,
          { borderColor: "transparent", "::before": { content: '"["' }, "::after": { content: '"]"' }, ":disabled": { backgroundColor: "transparent" } },
        ]),
      ),
      ...Object.fromEntries(
        (["secondary", "tertiary"] as const).map((variant) => [
          `variant:${variant} appearance:filled`,
          { backgroundColor: "transparent", ":hover": { backgroundColor: "var(--color-primary)", color: "var(--color-fg-on-primary)" } },
        ]),
      ),
      "variant:danger appearance:filled": {
        backgroundColor: "transparent",
        color: "var(--color-error-fg)",
        ":hover": { backgroundColor: "var(--color-error)", color: "var(--color-fg-on-error)" },
      },
    },
    badge: {
      base: { "::before": { content: '"["' }, "::after": { content: '"]"' } },
      "variant:weak": { backgroundColor: "transparent", borderColor: "transparent" },
    },
    card: { base: { border: "1px solid var(--color-border-subtle)", backgroundColor: "var(--color-bg-surface)" } },
    // 제목을 상자의 윗선 위에 끼운다. 여백과 글자 높이의 절반만큼 올린다.
    "card-title": {
      ...Object.fromEntries(
        ([["none", 16], ["small", 12], ["medium", 16], ["large", 24]] as const).map(([padding, size]) => [
          `top padding:${padding}`,
          {
            width: "fit-content",
            marginTop: `calc(-${size}px - 0.5lh - 1px)`,
            marginLeft: "-6px",
            paddingInline: "6px",
            backgroundColor: "var(--color-bg-surface)",
            color: "var(--color-primary-fg)",
          },
        ]),
      ),
    },
    // 넘치는 내용을 자르는 자리에서는 윗선에 끼운 제목이 잘리지 않게 자리를 비운다.
    "carousel-slide": { base: { paddingTop: "0.75em" } },
    avatar: { base: { borderRadius: "0" } },
    "avatar-count": { base: { borderRadius: "0" } },
    "pagination-button": { base: { fontFamily: "var(--font-control)" } },
    "icon-button": { "shape:circle": { borderRadius: "0" } },
    modal: { base: { border: "3px double var(--color-primary-fg)" } },
    "modal-title": { base: { "::before": { content: '"── "' }, "::after": { content: '" ──"' }, color: "var(--color-primary-fg)" } },
    menu: { base: { border: "1px solid var(--color-primary-fg)" } },
    "menu-item": { base: { ":hover": { backgroundColor: "var(--color-primary)", color: "var(--color-fg-on-primary)" } } },
    "select-panel": { base: { border: "1px solid var(--color-primary-fg)" } },
    "select-option": { active: { backgroundColor: "var(--color-primary)", color: "var(--color-fg-on-primary)" } },
    alert: { base: { backgroundColor: "transparent" } },
    "tabs-tab": { selected: { backgroundColor: "var(--color-primary)", color: "var(--color-fg-on-primary)" } },
    "segmented-control-indicator": { base: { backgroundColor: "var(--color-primary)" } },
    "segmented-control-option": { base: { ":checked": { color: "var(--color-fg-on-primary)" } } },
    switch: { base: { borderRadius: "0" } },
    "switch-thumb": { base: { borderRadius: "0" } },
    progress: { base: { height: "14px", borderRadius: "0", background: "repeating-linear-gradient(90deg, var(--color-bg-muted) 0 8px, transparent 8px 10px)" } },
    "progress-bar": {
      base: { borderRadius: "0", background: "repeating-linear-gradient(90deg, var(--color-primary-fg) 0 8px, var(--color-bg-surface) 8px 10px)" },
    },
    "table-header-cell": { base: { color: "var(--color-primary-fg)", fontWeight: "700" } },
    "side-nav-item": { current: { backgroundColor: "var(--color-primary)", color: "var(--color-fg-on-primary)" } },
  },
});

/** 아주 연한 베이지 바탕, 검정에 가까운 갈색 글자, 짙은 주황 하나. 장보기나 동네 서비스처럼 친근한 화면에 맞는다. */
export const carrot = defineTheme({
  name: "carrot",
  accent: ["#c4511b", "#f0834a"],
  neutral: "#9c8672",
  success: "#3f8a53",
  warning: "#c98612",
  error: "#b8322c",
  info: "#3a78a8",
  radius: 10,
  icons: lineIcons(2, "round"),
  tokens: {
    "--color-bg-page": ["#fcf9f4", "#1a1411"],
    "--color-bg-surface": ["#ffffff", "#261e19"],
    "--color-bg-subtle": ["#f5efe6", "#33291f"],
    "--color-bg-disabled": ["#ece5db", "#352b24"],
    "--color-primary-subtle": ["#fcebdd", "#45291a"],
    "--color-primary-fg": ["#b34713", "#f59a69"],
    "--color-bg-tooltip": ["#2b1c13", "#3d3129"],
    "--color-bg-toast": ["#2b1c13", "#3d3129"],
    "--color-fg-default": ["#2b1c13", "#f5ede4"],
    "--color-fg-muted": ["#5f4c3f", "#c9b9aa"],
    "--color-icon-primary": ["#3b291e", "#e6d9cc"],
  },
  components: {
    button: { base: { fontWeight: "600" } },
    card: {
      base: { boxShadow: ["0 1px 2px #2b1c130a, 0 8px 24px #2b1c130d", "none"] },
      "variant:outlined": { borderColor: "var(--color-border-faint)" },
    },
  },
});
