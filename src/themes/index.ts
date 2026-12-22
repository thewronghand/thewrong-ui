import { defineTheme } from "@/theme";

import { lineIcons } from "./line-icons";

const SANS = 'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji"';
const ROUNDED = `ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", ${SANS}`;
const SERIF = 'ui-serif, "Iowan Old Style", Georgia, "Noto Serif KR", serif';
const MONO = 'ui-monospace, "SF Mono", "Cascadia Code", Menlo, Consolas, "D2Coding", monospace';

/** 꿀색 강조, 알약 모양, 눌리는 깊이가 보이는 버튼. 가볍고 장난스러운 서비스에 맞는다. */
export const honey = defineTheme({
  name: "honey",
  accent: "#ffd54a",
  neutral: "#a58443",
  success: "#3f9b4f",
  warning: "#f08a24",
  error: "#d1432f",
  info: "#2f7dc0",
  radius: "full",
  font: ROUNDED,
  icons: lineIcons(3, "round"),
  components: {
    button: {
      base: { fontWeight: "700", letterSpacing: "0.01em" },
      "variant:primary appearance:filled": {
        boxShadow: "0 3px 0 #b8860b",
        ":active": { transform: "translateY(2px)", boxShadow: "0 1px 0 #b8860b" },
      },
      "appearance:outlined": { borderWidth: "2px" },
    },
    "icon-button": { "variant:primary appearance:filled": { boxShadow: "0 3px 0 #b8860b" } },
    card: {
      base: { boxShadow: ["0 4px 0 #ecdcae", "0 4px 0 #0d0a03"] },
      "variant:outlined": { borderWidth: "2px" },
    },
    badge: { base: { fontWeight: "700", letterSpacing: "0.02em" } },
    modal: { base: { borderRadius: "28px" } },
  },
});

/** 이끼색과 종이 같은 배경, 명조 제목. 글이 많은 화면에 맞는다. */
export const moss = defineTheme({
  name: "moss",
  accent: ["#3f6b3a", "#8fbf7f"],
  neutral: "#86856a",
  success: "#4b8b3b",
  warning: "#c98a1b",
  error: "#b3402e",
  info: "#3b7a8c",
  radius: "small",
  font: { body: SANS, control: SANS, display: SERIF },
  text: { ratio: 1.22 },
  components: {
    "card-title": { base: { fontFamily: "var(--font-display)", fontSize: "var(--text-lg)" } },
    "modal-title": { base: { fontFamily: "var(--font-display)" } },
    card: { "variant:elevated": { boxShadow: ["0 1px 2px #2f3b1f1f, 0 6px 16px #2f3b1f14", "0 6px 16px #00000066"] } },
    badge: { base: { fontWeight: "500" } },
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

/** 연분홍과 넉넉한 모서리, 옅은 그림자. 부드러운 인상이 필요한 화면에 맞는다. */
export const blossom = defineTheme({
  name: "blossom",
  accent: "#e0588f",
  neutral: "#b0708c",
  success: "#3c9d7a",
  warning: "#e39a3b",
  error: "#c93a4b",
  info: "#7a6fd0",
  radius: "large",
  motion: 1.2,
  icons: lineIcons(2.25, "round"),
  components: {
    button: {
      base: { fontWeight: "600" },
      "variant:primary appearance:filled": {
        boxShadow: ["0 4px 14px #e0588f4d", "0 4px 14px #00000080"],
        ":hover": { boxShadow: ["0 6px 18px #e0588f66", "0 6px 18px #00000099"] },
      },
    },
    card: {
      base: { boxShadow: ["0 8px 28px #b0708c24", "0 8px 28px #0000004d"] },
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

/** 고정폭 글꼴과 형광 초록. 개발 도구와 로그 화면에 맞고, 다크에서 가장 또렷하다. */
export const terminal = defineTheme({
  name: "terminal",
  accent: ["#1a7f37", "#3ddc84"],
  neutral: ["#5f7a68", "#3f7d5a"],
  success: "#2da44e",
  warning: "#d4a017",
  error: "#e5534b",
  info: "#3b8fd9",
  radius: 2,
  font: MONO,
  text: { base: 15, ratio: 1.15 },
  motion: "none",
  icons: lineIcons(2, "square"),
  tokens: { "--color-bg-page": ["#f6faf7", "#07100b"], "--color-bg-surface": ["#ffffff", "#0d1912"] },
  components: {
    button: {
      base: { fontWeight: "600" },
      "variant:primary appearance:filled": { boxShadow: ["none", "0 0 16px #3ddc8455"] },
      "appearance:outlined": { borderStyle: "dashed" },
    },
    badge: { base: { textTransform: "uppercase", letterSpacing: "0.06em" } },
    card: { "variant:outlined": { borderStyle: "dashed" } },
  },
});
