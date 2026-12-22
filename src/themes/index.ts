import { defineTheme } from "@/theme";

import { lineIcons } from "./line-icons";

const MONO = '"D2Coding", ui-monospace, "SF Mono", Menlo, Consolas, "Noto Sans Mono CJK KR", monospace';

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

/** 글자색과 배경색을 뒤집는다. 안에 있는 흐린 글자와 아이콘도 같은 색으로 맞춘다. */
const INVERTED = {
  backgroundColor: "var(--color-primary)",
  color: "var(--color-fg-on-primary)",
  "--color-fg-muted": "var(--color-fg-on-primary)",
  "--color-fg-subtle": "var(--color-fg-on-primary)",
  "--color-icon-secondary": "var(--color-fg-on-primary)",
};
/** 상자의 선과 제목. 라이트는 검정, 다크는 호박색이다. */
const FRAME: [string, string] = ["#1c1b19", "#ffb000"];
const frame = (line: string): [string, string] => [`${line} ${FRAME[0]}`, `${line} ${FRAME[1]}`];
const BRACKETED = { base: { "::before": { content: '"["' }, "::after": { content: '"]"' } } };
/** 도트로 찍은 음영(░▒). 색 하나로 글자 화면의 회색을 흉내 낸다. */
const shade = (color: string) => `repeating-conic-gradient(${color} 0 25%, transparent 0 50%) 0 0 / 4px 4px`;
const SHADED_BACKDROP = { base: { background: `${shade("var(--color-bg-page)")}, var(--color-bg-overlay)` } };
/** 상자의 네 변 가운데 `[ ]`만 남긴다. */
const brackets = (color: string) => {
  const line = `linear-gradient(${color}, ${color})`;
  const corners = ["left top", "left bottom", "right top", "right bottom"].map((place) => `${line} ${place} / 5px 2px no-repeat`);
  return [`${line} left / 2px 100% no-repeat`, `${line} right / 2px 100% no-repeat`, ...corners].join(", ");
};
const FRAME_BRACKETS: [string, string] = [brackets(FRAME[0]), brackets(FRAME[1])];
const CHECKBOX = {
  base: {
    border: "0",
    borderRadius: "0",
    color: FRAME,
    background: brackets("var(--color-icon-secondary)"),
    ":checked": { background: FRAME_BRACKETS },
  },
};
const SQUARE = { base: { borderRadius: "0" } };
const TUI_ICONS = {
  "chevron-down": "M4 8h16l-8 9z",
  "chevron-left": "M16 4v16l-9-8z",
  "chevron-right": "M8 4v16l9-8z",
  "chevrons-left": "M12 4v16l-9-8zM21 4v16l-9-8z",
  "chevrons-right": "M3 4v16l9-8zM12 4v16l9-8z",
  "arrow-up-down": "M12 2l6 8H6zM12 22l6-8H6z",
};

/** 호박색 단말기 화면(TUI). 크기가 하나인 고정폭 글자, 대괄호 버튼, 반전된 선택, 선 상자에 끼운 제목. 개발 도구와 로그 화면에 맞는다. */
export const terminal = defineTheme({
  name: "terminal",
  accent: "#ffb000",
  neutral: ["#8a857c", "#8f7444"],
  success: ["#2b8a3e", "#8fce4a"],
  warning: ["#b37400", "#ffd23f"],
  error: ["#c92a2a", "#ff6b4a"],
  info: ["#1c6fb8", "#6cb6d9"],
  radius: "none",
  font: MONO,
  text: { base: 15, ratio: 1 },
  motion: "none",
  icons: {
    ...lineIcons(2.5, "square"),
    ...Object.fromEntries(Object.entries(TUI_ICONS).map(([name, path]) => [name, `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`])),
  },
  tokens: {
    "--color-bg-page": ["#fdfdfc", "#0c0a07"],
    "--color-bg-surface": ["#fdfdfc", "#0c0a07"],
    "--color-bg-subtle": ["#f2f2f0", "#1e180d"],
    "--color-bg-muted": ["#e8e8e6", "#2a2112"],
    "--color-bg-disabled": ["#f2f2f0", "#18140c"],
    "--color-bg-toast": ["#1c1b19", "#1e180d"],
    "--color-primary-fg": ["#8f5200", "#ffb000"],
    "--color-fg-default": ["#1c1b19", "#ffd58a"],
    "--color-fg-muted": ["#55524c", "#c99a4b"],
    "--color-fg-subtle": ["#6b6862", "#ab8340"],
    "--color-border-subtle": ["#a8a59f", "#6b5023"],
    "--shadow-control-src": "0 0 #0000",
    "--shadow-surface-src": "0 0 #0000",
    "--shadow-overlay-src": ["10px 10px 0 #00000026", "10px 10px 0 #ffb00026"],
  },
  components: {
    heading: {
      "level:1": { width: "fit-content", paddingInline: "1ch", ...INVERTED },
      "level:2": { color: FRAME, "::before": { content: '"▓▒░ "' } },
    },
    button: {
      base: { fontWeight: "700" },
      ...Object.fromEntries(
        (["filled", "outlined", "transparent"] as const).map((appearance) => [
          `appearance:${appearance}`,
          { borderColor: "transparent", ...BRACKETED.base, ":disabled": { backgroundColor: "transparent" } },
        ]),
      ),
      ...Object.fromEntries(
        ([["secondary", FRAME], ["tertiary", "var(--color-fg-muted)"]] as const).map(([variant, color]) => [
          `variant:${variant} appearance:filled`,
          { backgroundColor: "transparent", color, ":hover": INVERTED },
        ]),
      ),
      "variant:danger appearance:filled": {
        backgroundColor: "transparent",
        color: "var(--color-error-fg)",
        ":hover": { backgroundColor: "var(--color-error)", color: "var(--color-fg-on-error)" },
      },
    },
    "icon-button": {
      "shape:circle": { borderRadius: "0" },
      "appearance:outlined": { borderColor: "transparent", background: brackets("var(--color-icon-secondary)"), ":hover": { background: FRAME_BRACKETS } },
    },
    badge: {
      base: BRACKETED.base,
      "variant:weak": { backgroundColor: "transparent", borderColor: "transparent" },
    },
    card: { base: { border: "1px solid var(--color-border-subtle)", backgroundColor: "var(--color-bg-surface)" } },
    // 제목을 상자의 윗선 위에 끼운다. 여백과 글자 높이의 절반만큼 올린다.
    "card-title": Object.fromEntries(
      ([["none", 16], ["small", 12], ["medium", 16], ["large", 24]] as const).map(([padding, size]) => [
        `top padding:${padding}`,
        {
          width: "fit-content",
          marginTop: `calc(-${size}px - 0.5lh - 1px)`,
          marginLeft: "-1ch",
          paddingInline: "1ch",
          backgroundColor: "var(--color-bg-surface)",
          color: FRAME,
        },
      ]),
    ),
    // 넘치는 내용을 자르는 자리에서는 윗선에 끼운 제목이 잘리지 않게 자리를 비운다.
    "carousel-slide": { base: { paddingTop: "0.75em" } },

    checkbox: CHECKBOX,
    "checkbox-group-box": CHECKBOX,
    "table-checkbox": CHECKBOX,
    // 위아래 변을 지우면 둥근 상자가 `( )`로 보인다.
    "radio-indicator": { base: { borderTopColor: "transparent", borderBottomColor: "transparent", backgroundColor: "transparent" } },
    switch: {
      base: {
        borderRadius: "0",
        background: brackets("var(--color-icon-secondary)"),
        ":checked": { background: FRAME_BRACKETS },
      },
    },
    "switch-thumb": { base: { borderRadius: "0", clipPath: "inset(2px)", backgroundColor: "var(--color-icon-secondary)", ":checked": { backgroundColor: FRAME } } },
    input: { base: { caretColor: FRAME } },
    textarea: { base: { caretColor: FRAME } },

    alert: {
      base: { backgroundColor: "transparent", "::before": { fontWeight: "700", whiteSpace: "pre" } },
      "color:neutral": { "::before": { content: '"[NOTE]"' } },
      "color:success": { "::before": { content: '"[ OK ]"', color: "var(--color-success-fg)" } },
      "color:warning": { "::before": { content: '"[WARN]"', color: "var(--color-warning-fg)" } },
      "color:error": { "::before": { content: '"[FAIL]"', color: "var(--color-error-fg)" } },
      "color:info": { "::before": { content: '"[INFO]"', color: "var(--color-info-fg)" } },
    },
    // 상태는 앞의 글자가 알려 준다.
    "alert-icon": { base: { display: "none" } },

    modal: { base: { border: frame("3px double") } },
    "modal-title": { base: { "::before": { content: '"── "' }, "::after": { content: '" ──"' }, color: FRAME } },
    "modal-backdrop": SHADED_BACKDROP,
    "drawer-backdrop": SHADED_BACKDROP,
    "command-palette-backdrop": SHADED_BACKDROP,
    drawer: { base: { borderLeft: frame("3px double") } },
    "drawer-title": { base: { color: FRAME } },
    "command-palette": { base: { border: frame("3px double") } },
    "command-palette-item": { active: INVERTED },
    menu: { base: { border: frame("1px solid") } },
    "menu-item": { base: { ":hover": INVERTED } },
    "select-panel": { base: { border: frame("1px solid") } },
    "select-option": { active: INVERTED },
    popover: { base: { border: frame("1px solid") } },
    "picker-panel": { base: { border: frame("1px solid") } },
    "picker-cancel": BRACKETED,
    "picker-apply": BRACKETED,
    "tabs-tab": { selected: { ...INVERTED, borderColor: "var(--color-primary)" } },
    "segmented-control-indicator": { base: { backgroundColor: "var(--color-primary)" } },
    "segmented-control-option": { base: { ":checked": { color: "var(--color-fg-on-primary)" } } },
    "side-nav-item": { current: INVERTED },
    "tree-view-item": { selected: INVERTED },
    "list-item": { selected: INVERTED },

    progress: { base: { height: "1lh", borderRadius: "0", background: shade("var(--color-border-subtle)") } },
    "progress-bar": { base: { borderRadius: "0", backgroundColor: "var(--color-primary)" } },
    skeleton: { base: { background: shade("var(--color-border-subtle)") } },
    "table-header-cell": { base: { ...INVERTED, fontWeight: "700" } },
    "pagination-button": { base: { fontFamily: "var(--font-control)" }, current: INVERTED },

    avatar: SQUARE,
    "avatar-count": SQUARE,
    "status-dot-mark": SQUARE,
    "timeline-marker": SQUARE,
    "stepper-marker": SQUARE,
    "chat-scroll-button": SQUARE,
    "speed-dial-trigger": SQUARE,
    "speed-dial-action": SQUARE,
  },
});

/**
 * 거의 흰 베이지 바탕, 검정에 가까운 갈색 글자, 채도 높은 주황 하나. 장보기나 동네 서비스처럼 친근한 화면에 맞는다.
 * 주황 위의 흰 글자는 대비가 2.9:1이다. 기기에서 높은 대비를 고르면 4.5:1을 넘는 짙은 주황을 쓴다.
 */
export const carrot = defineTheme({
  name: "carrot",
  accent: "#ff6600",
  neutral: "#8f8983",
  success: "#0a8465",
  warning: "#c49725",
  error: "#dc2a20",
  info: "#1b6fe4",
  radius: 10,
  icons: lineIcons(2, "round"),
  tokens: {
    "--color-bg-page": ["#fffefd", "#141312"],
    "--color-bg-surface": ["#ffffff", "#1d1b1a"],
    "--color-bg-subtle": ["#f7f6f5", "#292624"],
    "--color-bg-disabled": ["#f0efed", "#2b2826"],
    "--color-primary-hover": "#f25c00",
    "--color-primary-active": "#e14d00",
    "--color-fg-on-primary": "#ffffff",
    "--color-primary-indicator": "#ff6600",
    "--color-primary-subtle": ["#fff2ec", "#3a261c"],
    "--color-primary-fg": ["#c24100", "#ff8f52"],
    "--color-bg-tooltip": ["#211c19", "#3a3633"],
    "--color-bg-toast": ["#211c19", "#3a3633"],
    "--color-fg-default": ["#211c19", "#f4f1ee"],
    "--color-fg-muted": ["#5c5550", "#c0bab5"],
    "--color-icon-primary": ["#2e2824", "#e6e1dd"],
  },
  components: {
    button: { base: { fontWeight: "700" } },
    "segmented-control-indicator": { base: { backgroundColor: "var(--color-primary-subtle)" } },
    "segmented-control-option": { base: { ":checked": { color: "var(--color-primary-fg)" } } },
    // 채우는 자리에는 글자가 놓이지 않으므로 강조색을 그대로 쓴다.
    "progress-bar": { base: { backgroundColor: "var(--color-primary)" } },
    card: {
      base: { boxShadow: "none" },
      "variant:elevated": { boxShadow: ["0 1px 2px #211c190a, 0 6px 20px #211c190d", "none"] },
      "variant:outlined": { borderColor: "var(--color-border-faint)" },
    },
  },
  conditions: [
    { when: { contrast: "more" }, tokens: { "--color-primary": "#c24100", "--color-primary-hover": "#a83800", "--color-primary-active": "#8f2f00" } },
  ],
});
