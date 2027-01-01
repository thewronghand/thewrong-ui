import { defineTheme, type StyleRule } from "@/theme";

import { lineIcons } from "./line-icons";
import { pixelIcons } from "./pixel-icons";

export { akira } from "./akira";
export { dither } from "./dither";
export { gum } from "./gum";
export { jelly } from "./jelly";
export { paper } from "./paper";
export { resol } from "./resol";
export { riso } from "./riso";
export { rpg } from "./rpg";
export { synth } from "./synth";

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
    "--scrollbar-radius": "0",
  },
  components: {
    button: { base: { fontWeight: "600", letterSpacing: "0.01em" } },
    card: {
      "variant:outlined": { borderColor: ["#111111", "#f2f2f2"] },
      "variant:elevated": { boxShadow: ["4px 4px 0 #111111", "4px 4px 0 #f2f2f2"] },
    },
    badge: { base: { fontWeight: "600" }, "variant:weak": { backgroundColor: "transparent" } },
    modal: { base: { border: "1px solid var(--color-fg-default)" } },
    "bottom-sheet": { base: { borderTop: "1px solid var(--color-fg-default)" } },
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
const TOAST_FRAME = "1px solid #ffb000";
const BRACKETED = { "::before": { content: '"["' }, "::after": { content: '"]"' } };
/** 도트로 찍은 음영(░▒). 색 하나로 글자 화면의 회색을 흉내 낸다. */
const shade = (color: string) => `repeating-conic-gradient(${color} 0 25%, transparent 0 50%) 0 0 / 4px 4px`;
const SHADED_BACKDROP = { base: { background: `${shade("var(--color-bg-page)")}, var(--color-bg-overlay)` } };
/** 흐림 대신 바탕색 점무늬로 덮는다. 뒤의 글자와 테두리가 점선처럼 끊겨 보인다. */
const SHADED_COVER = `${shade("var(--color-bg-surface)")}, color-mix(in srgb, var(--color-bg-surface) 40%, transparent)`;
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
    // 바탕을 칠하지 않으므로, 강조색 위에 놓이는 표시도 선과 같은 색으로 그린다.
    "--color-fg-on-primary": FRAME,
    background: brackets("var(--color-icon-secondary)"),
    ":checked": { background: FRAME_BRACKETS },
  },
};
/** 채운 칸(█)과 남은 칸(░), 세로 막대 손잡이(┃). 손잡이 둘레의 바탕색 띠가 채움과 손잡이를 떼어 놓는다. */
const SLIDER = {
  "--slider-track-height": "12px",
  "--slider-track-radius": "0",
  "--slider-track-filled": "var(--color-primary)",
  "--slider-track-rest": "transparent",
  "--slider-track-pattern": shade("var(--color-border-subtle)"),
  "--slider-thumb-width": "10px",
  "--slider-thumb-height": "22px",
  "--slider-thumb-radius": "0",
  "--slider-thumb-border": "var(--color-bg-surface)",
  "--slider-thumb-background": "var(--color-fg-default)",
  "--slider-mark-height": "22px",
};
/** 비활성은 무늬를 지우지 않고 색만 뺀다. 채운 자리는 그대로 읽힌다. */
const SLIDER_OFF = {
  "--slider-track-filled": "var(--color-border-subtle)",
  "--slider-track-rest": "transparent",
  "--slider-thumb-border": "var(--color-bg-surface)",
  "--slider-thumb-background": "var(--color-border-subtle)",
  "--slider-mark": "var(--color-border-subtle)",
};
/** 나란한 두 줄. 3px 가운데 1px을 비운다. */
const doubleRule = (angle: string): [string, string] => {
  const draw = (color: string) => `linear-gradient(${angle}, ${color} 1px, transparent 1px 2px, ${color} 2px)`;
  return [draw(FRAME[0]), draw(FRAME[1])];
};
const HIDDEN = { display: "none" };
const SQUARE = { base: { borderRadius: "0" } };
/** 차트의 면. 첫 계열은 채운 칸(█)이고 나머지는 줄과 점으로 찍어 색 말고도 구분된다. */
const CHART_FILL = Object.fromEntries(
  ([
    [2, "repeating-linear-gradient(0deg, var(--chart-series) 0 2px, transparent 2px 4px)"],
    [3, "repeating-conic-gradient(var(--chart-series) 0 25%, transparent 0 50%) 0 0 / 6px 6px"],
    [4, "repeating-linear-gradient(90deg, var(--chart-series) 0 2px, transparent 2px 4px)"],
    [6, "repeating-linear-gradient(0deg, var(--chart-series) 0 4px, transparent 4px 6px)"],
  ] as const).map(([color, pattern]) => [`color:${color}`, { background: `${pattern}, color-mix(in srgb, var(--chart-series) 40%, transparent)` }]),
);
/** 떠 있는 상자의 그림자. 번지지 않는 네모를 오른쪽 아래로 민다. */
const BLOCK_SHADOW: [string, string] = ["10px 10px 0 #00000026", "10px 10px 0 #ffb00026"];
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
  icons: pixelIcons,
  tokens: {
    "--color-bg-page": ["#fdfdfc", "#0c0a07"],
    "--color-bg-surface": ["#fdfdfc", "#0c0a07"],
    "--color-bg-subtle": ["#f2f2f0", "#1e180d"],
    "--color-bg-muted": ["#e8e8e6", "#2a2112"],
    "--color-bg-disabled": ["#f2f2f0", "#18140c"],
    "--color-bg-toast": ["#1c1b19", "#1e180d"],
    "--color-fg-toast": "#ffd58a",
    "--color-fg-toast-muted": "#c99a4b",
    "--color-fg-toast-hover": "#ffd58a",
    "--color-primary-fg": ["#8f5200", "#ffb000"],
    "--color-fg-default": ["#1c1b19", "#ffd58a"],
    "--color-fg-muted": ["#55524c", "#c99a4b"],
    "--color-fg-subtle": ["#6b6862", "#ab8340"],
    "--color-border-subtle": ["#a8a59f", "#6b5023"],
    "--shadow-control-src": "0 0 #0000",
    "--shadow-surface-src": "0 0 #0000",
    "--radius-level-meter": "0px",
    "--chart-dot": "3px",
    "--chart-line-width": "3px",
    // 글자 화면의 스크롤바. 채운 칸(█)이 점무늬(░) 위를 오간다.
    "--scrollbar-size": "12px",
    "--scrollbar-radius": "0",
    "--scrollbar-thumb": FRAME,
    "--scrollbar-track": shade("var(--color-border-subtle)"),
    // 나머지 움직임은 껐지만 화면 가장자리에서 나오는 것과 기다리는 표시는 칸 단위로 끊어 움직인다.
    "--motion-steps": "6",
    "--ease-spin": "steps(8)",
    "--ease-pulse": "steps(2)",
    "--ease-ping": "steps(3)",
    "--ease-progress": "steps(12)",
    "--shadow-overlay-src": BLOCK_SHADOW,
    "--shadow-tooltip-src": BLOCK_SHADOW, // 팝오버, 날짜·월·시각 피커, 스피드 다이얼의 이름표가 쓴다.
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
          { borderColor: "transparent", ...BRACKETED, ":disabled": { backgroundColor: "transparent" } },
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
      base: BRACKETED,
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
    "checkbox-group-box": { ...CHECKBOX, invalid: { background: brackets("var(--color-error-fg)"), ":disabled": { background: brackets("var(--color-icon-secondary)") } } },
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

    // 토스트는 두 모드 모두 어두운 바탕이라 선도 호박색 하나로 그린다. 한 줄씩 올라오고 닫을 때는 바로 사라진다.
    toast: {
      base: { border: TOAST_FRAME, boxShadow: "var(--shadow-overlay-src)", animation: "ui-lines-in 210ms steps(3)" },
      closing: { animation: "ui-fade-out 0s forwards" },
    },
    "toast-icon": {
      ...Object.fromEntries((["success", "error", "blank"] as const).map((type) => [`type:${type}`, { display: "none" }])),
    },
    "toast-message": {
      base: { display: "flex", "::before": { fontWeight: "700", whiteSpace: "pre", marginBlock: "4px" } },
      "type:success": { "::before": { content: '"[ OK ]"', color: "var(--color-toast-tone-success)" } },
      "type:error": { "::before": { content: '"[FAIL]"', color: "var(--color-toast-tone-danger)" } },
      "type:blank": { "::before": { content: '"[INFO]"', color: "var(--color-toast-tone-info)" } },
    },
    "action-toast": { base: { border: TOAST_FRAME, boxShadow: "var(--shadow-overlay-src)" } },

    modal: { base: { border: frame("3px double") } },
    "modal-title": { base: { "::before": { content: '"── "' }, "::after": { content: '" ──"' }, color: FRAME } },
    "modal-backdrop": SHADED_BACKDROP,
    "drawer-backdrop": SHADED_BACKDROP,
    "command-palette-backdrop": SHADED_BACKDROP,
    drawer: { base: { borderLeft: frame("3px double") } },
    "drawer-title": { base: { color: FRAME } },
    "bottom-sheet-backdrop": SHADED_BACKDROP,
    // 아랫변은 화면 바닥 밖에 놓여 보이지 않는다.
    "bottom-sheet": { base: { border: frame("3px double") } },
    "bottom-sheet-title": { base: { color: FRAME } },
    "bottom-sheet-handle": { base: { borderRadius: "0", backgroundColor: FRAME } },
    "command-palette": { base: { border: frame("3px double") } },
    "command-palette-item": { active: INVERTED },
    menu: { base: { border: frame("1px solid") } },
    "menu-item": { base: { ":hover": INVERTED } },
    "select-panel": { base: { border: frame("1px solid") } },
    "select-option": { active: INVERTED },
    popover: { base: { border: frame("1px solid") } },
    "picker-panel": { base: { border: frame("1px solid") } },
    "picker-day-marker": SQUARE,
    "tabs-tab": { selected: { ...INVERTED, borderColor: "var(--color-primary)" } },
    "segmented-control-indicator": { base: { backgroundColor: "var(--color-primary)" } },
    "segmented-control-option": { base: { ":checked": { color: "var(--color-fg-on-primary)" } } },
    "side-nav-item": { current: INVERTED },
    "tree-view-item": { selected: INVERTED },
    "list-item": { selected: INVERTED },

    progress: { base: { height: "1lh", borderRadius: "0", background: shade("var(--color-border-subtle)") } },
    "progress-bar": { base: { borderRadius: "0", backgroundColor: "var(--color-primary)" } },
    // 막대는 한 칸씩 쌓이고 선은 한 칸씩 그어진다.
    "chart-marks": { base: { animation: "ui-chart-in 360ms steps(8)" }, "type:pie": { animation: "ui-chart-sweep 480ms steps(12)" } },
    "chart-bar": CHART_FILL,
    "chart-slice": CHART_FILL,
    "chart-swatch": { ...CHART_FILL, "shape:line": { background: "var(--chart-series)" } },
    "chart-grid": { base: { opacity: "0.5" }, zero: { opacity: "1" } },
    "chart-point": SQUARE,
    "chart-tooltip": { base: { border: frame("1px solid") } },
    slider: { base: { ...SLIDER, ":disabled": SLIDER_OFF } },
    "range-slider": { base: SLIDER, disabled: SLIDER_OFF },
    skeleton: { base: { borderRadius: "0", background: shade("var(--color-border-subtle)") } },
    "loading-overlay": { base: { background: SHADED_COVER, backdropFilter: "none" } },
    "loading-overlay-indicator": {
      base: {
        flexDirection: "row",
        gap: "1ch",
        padding: "8px 2ch",
        border: frame("1px solid"),
        backgroundColor: "var(--color-bg-surface)",
        boxShadow: ["6px 6px 0 #00000026", "6px 6px 0 #ffb00026"],
      },
    },
    // 다크의 기본 줄무늬가 이미 또렷하다. 그보다 진하게 밝힌다.
    table: { "variant:striped": { "--color-bg-table-row-odd": ["color-mix(in srgb, var(--color-bg-muted) 50%, var(--color-bg-table-row-even))", "#382e1b"], "--color-bg-table-row-hover": ["var(--color-bg-muted)", "#4b3e24"] } },
    "table-header-cell": { base: { ...INVERTED, fontWeight: "700" } },
    "pagination-button": { base: { fontFamily: "var(--font-control)" }, current: INVERTED },

    // 한 줄 상태 글도 같다. 뜻이 없는 neutral의 아이콘과 도는 표시는 그대로 둔다.
    "status-text-icon": { "color:success": HIDDEN, "color:warning": HIDDEN, "color:error": HIDDEN, "color:info": HIDDEN },
    "status-text-message": {
      base: { "::before": { flexShrink: "0", marginRight: "1ch", fontWeight: "700", whiteSpace: "pre" } },
      "color:success": { "::before": { content: '"[ OK ]"' } },
      "color:warning": { "::before": { content: '"[WARN]"' } },
      "color:error": { "::before": { content: '"[FAIL]"' } },
      "color:info": { "::before": { content: '"[INFO]"' } },
    },
    // 창을 나누는 선(│)은 잡으면 두 줄(║)이 된다. 두 줄 사이가 비도록 가운데 선을 지운다.
    "split-pane-handle": {
      base: { ":hover": { background: "transparent" }, ":focus-visible": { background: "transparent" } },
      dragging: { background: "transparent" },
      "orientation:horizontal": { "::after": { background: doubleRule("90deg") } },
      "orientation:vertical": { "::after": { background: doubleRule("0deg") } },
    },

    avatar: SQUARE,
    "avatar-count": SQUARE,
    "status-dot-mark": SQUARE,
    "info-tooltip": SQUARE,
    "empty-state-icon": SQUARE,
    "timeline-marker": SQUARE,
    "stepper-marker": SQUARE,
    "chat-scroll-button": SQUARE,
    "speed-dial-trigger": SQUARE,
    "speed-dial-action": SQUARE,
  },
  // 카드의 포커스 링과 고대비의 윤곽선은 카드의 내용보다 위에 그려져 윗선에 끼운 제목을 가로지른다. 제목을 따로 쌓고, 링을 그리는 제목의 가상 요소는 글자 뒤로 보낸다.
  // 강조색으로 채운 것의 가장자리에 두르는 링은 바탕에 묻히므로 채운 색으로 두고 안쪽에 긋는다. 머리칸의 정렬 버튼은 바깥에 두른다. 줄에 넣은 다른 버튼은 놓이는 바탕이 저마다 달라 건드리지 않는다.
  css: `
[data-ui="card-title"][data-top]:theme { isolation: isolate; }
[data-ui="card-title"][data-top]:theme > :is(a, button) { margin-inline: -1ch; padding-inline: 1ch; background: var(--color-bg-surface); }
[data-ui="card-title"][data-top]:theme > :is(a, button)::after { z-index: -1; }
[data-ui="table-header-cell"]:theme > div > button:not([data-ui]):focus-visible { outline: 2px solid var(--color-fg-on-primary); }
:is([data-ui="tabs-tab"][data-selected], :is([data-ui="side-nav-item"], [data-ui="pagination-button"])[data-current]):focus-visible:theme, :focus-visible > [data-ui="tree-view-item"][data-selected]:theme, [data-ui="list-item"][data-selected]:theme > :focus-visible { --color-focus-primary: var(--color-primary); --color-primary-indicator: var(--color-primary); outline: 2px solid var(--color-fg-on-primary); outline-offset: -4px; }`,
});

const CIRCLE = "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z";
/** 속을 채우고 표시를 오려 낸 상태 아이콘. */
const SOLID_ICONS = {
  "circle-check": `${CIRCLE}M10.4 16.6 6.2 12.4l1.6-1.6 2.6 2.6 5.8-5.8 1.6 1.6z`,
  "circle-x": `${CIRCLE}M8.5 7 12 10.5 15.5 7 17 8.5 13.5 12 17 15.5 15.5 17 12 13.5 8.5 17 7 15.5 10.5 12 7 8.5z`,
  info: `${CIRCLE}M11 10.5h2V17h-2zM11 7h2v2h-2z`,
  "triangle-alert": "M13.7 3.5a2 2 0 0 0-3.4 0L1.6 18a2 2 0 0 0 1.7 3h17.4a2 2 0 0 0 1.7-3zM11 9h2v5h-2zM11 16h2v2h-2z",
};

/** 라이트는 검정 바탕에 흰 글자, 다크는 반대다. */
const SOLID_NEUTRAL: StyleRule = {
  backgroundColor: "var(--color-fg-default)",
  color: "var(--color-bg-surface)",
  ":hover": { backgroundColor: ["#3d3530", "#dcd7d2"] },
  ":active": { backgroundColor: ["#564c45", "#c5beb8"] },
};

/**
 * 거의 흰 베이지 바탕, 검정에 가까운 갈색 글자, 채도 높은 주황 하나. 장보기나 동네 서비스처럼 친근한 화면에 맞는다.
 * 주황 위의 흰 글자는 대비가 2.9:1이다. 기기에서 높은 대비를 고르면 4.5:1을 넘는 짙은 주황을 쓴다.
 */
export const carrot = defineTheme({
  name: "carrot",
  accent: "#ff6600",
  neutral: "#8f8983",
  success: "#00875f",
  warning: "#f2ae00",
  error: "#dc2a20",
  info: "#1b6fe4",
  radius: 10,
  icons: {
    ...lineIcons(2, "round"),
    ...Object.fromEntries(Object.entries(SOLID_ICONS).map(([name, path]) => [name, `<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${path}"/></svg>`])),
  },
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
    "--color-success-fg": ["#00875f", "#35ce9a"],
    "--color-success-border": ["#00875f", "#22b27f"],
    "--color-warning-fg": ["#a36a00", "#f0b429"],
    "--color-warning-border": ["#e09a00", "#ca901c"],
    "--color-error-fg": ["#d01f16", "#ff7d70"],
    "--color-error-border": ["#dc2a20", "#f0483c"],
    "--color-info-fg": ["#1b6fe4", "#6fb1ff"],
    "--color-info-border": ["#1b6fe4", "#41a2f9"],
    "--color-bg-tooltip": ["#211c19", "#3a3633"],
    "--color-bg-toast": ["#211c19", "#3a3633"],
    "--color-fg-default": ["#211c19", "#f4f1ee"],
    "--color-fg-muted": ["#5c5550", "#c0bab5"],
    "--color-icon-primary": ["#2e2824", "#e6e1dd"],
  },
  components: {
    button: { base: { fontWeight: "700" }, "variant:secondary appearance:filled": SOLID_NEUTRAL },
    "icon-button": { "variant:secondary appearance:filled": SOLID_NEUTRAL },
    "segmented-control-indicator": { base: { backgroundColor: "var(--color-fg-default)" } },
    "segmented-control-option": { base: { ":checked": { color: "var(--color-bg-surface)" } } },
    // 채우는 자리에는 글자가 놓이지 않으므로 강조색을 그대로 쓴다.
    "progress-bar": { base: { backgroundColor: "var(--color-primary)" } },
    // 상태는 옅은 바탕 대신 선명한 글자와 테두리로 알린다.
    badge: { "variant:weak": { backgroundColor: "var(--color-bg-surface)" } },
    alert: { base: { backgroundColor: "var(--color-bg-surface)" } },
    chip: Object.fromEntries((["success", "warning", "error", "info"] as const).map((color) => [`color:${color}`, { backgroundColor: "var(--color-bg-surface)" }])),
    "timeline-marker": { icon: { backgroundColor: "var(--color-bg-surface)" } },
    "toolbar-summary-item": Object.fromEntries((["success", "warning", "error", "info"] as const).map((color) => [
      `variant:${color}`, { backgroundColor: "var(--color-bg-surface)", boxShadow: `inset 0 0 0 1px var(--color-${color}-border)` },
    ])),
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
