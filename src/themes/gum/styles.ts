import type { StyleRule, ThemeInput } from "@/theme";

import { EDGE, FACE, FG, HALF, INK, mix, ON_BLACK, ON_FACE, ON_PRIMARY, PRIMARY, RED, SERIES, SHADE, SURFACE, YELLOW, type Pair } from "./colors";
import { flat, LOOSE_CORNERS, raised } from "./motion";

/** 움직이지 않는 모양. 1px 선과 4px 모서리, 고른 것은 분홍 면이다. */

const line = (color: string | Pair = INK): StyleRule => ({ borderWidth: "1px", borderStyle: "solid", borderColor: color });
/** 끈 것에는 `borderColor`가 적용되지 않아 글자색 선이 나오므로 한 번에 적는다. */
const NO_LINE: StyleRule = { border: "1px solid transparent" };
/** 움직임을 줄인 화면에서 떠오르는 대신 바뀌는 바탕(lift.ts). 글자가 읽히는 쪽으로 옮긴다. */
const tones = (hover: string | Pair, active: string | Pair): StyleRule => ({ "--color-button-secondary-hover": hover, "--color-button-secondary-active": active });
const PAPER_TONES = tones(mix(FG, 12, SURFACE), mix(FG, 24, SURFACE));
const DANGER_TONES = tones(mix(FG, 9, SURFACE), mix(FG, 12, SURFACE));
const PINK_TONES = tones("var(--color-primary-hover)", "var(--color-primary-active)");
const PILL = { borderRadius: "999px" };
/** 고른 항목. 안에 담긴 글과 표시도 분홍 위에서 읽히게 한다. */
const PICKED_FILL: StyleRule = { borderColor: EDGE, backgroundColor: FACE, color: FG };
const PICKED: StyleRule = { ...ON_FACE, ...PICKED_FILL };
/** 글자와 아이콘만 얹는 분홍. */
const PINK_FILL: StyleRule = { ...PINK_TONES, borderColor: EDGE, backgroundColor: PRIMARY, color: ON_PRIMARY };
/** 기간의 사이처럼 고른 것에 딸린 자리. */
const PALE_PINK = mix(PRIMARY, 32, SURFACE);
/** 어두운 화면에서는 주 버튼이 분홍이라, 거기서만 옅은 분홍 면으로 물러난다. */
const SOFT_PINK: StyleRule = {
  ...tones(["var(--color-primary-hover)", mix(PRIMARY, 38, SURFACE)], ["var(--color-primary-active)", mix(PRIMARY, 44, SURFACE)]),
  borderColor: [EDGE, PRIMARY],
  backgroundColor: [PRIMARY, PALE_PINK],
  color: [ON_PRIMARY, FG],
};
/** 덜 중요한 버튼의 옅은 글. 올리거나 누르면 바탕이 바뀌므로 본래 색으로 돌아온다. */
const quiet = (color: string): StyleRule => ({ color, ":hover": { color: FG }, ":active": { color: FG } });
const OFF: StyleRule = { borderColor: HALF, backgroundColor: "transparent", color: "var(--color-fg-disabled)" };

const BUTTON = {
  "appearance:filled": { ...PAPER_TONES, ...line(), fontWeight: "500", boxShadow: flat(), ":disabled": OFF },
  "appearance:outlined": { ...PAPER_TONES, ...line(), backgroundColor: "transparent", color: FG, fontWeight: "500", boxShadow: flat(), ":hover": { backgroundColor: SURFACE }, ":active": { backgroundColor: SURFACE }, ":disabled": OFF },
  "appearance:transparent": { ...NO_LINE, ...PILL, color: FG, fontWeight: "500", ":hover": { borderColor: INK, backgroundColor: SURFACE }, ":active": { borderColor: INK, backgroundColor: "var(--color-bg-subtle)" } },
  "variant:primary appearance:filled": { ...tones([mix(FG, 80, SURFACE), "var(--color-primary-hover)"], [mix(FG, 62, SURFACE), "var(--color-primary-active)"]), borderColor: EDGE, backgroundColor: [FG, PRIMARY], color: [SURFACE, ON_PRIMARY] },
  "variant:secondary appearance:filled": { backgroundColor: SURFACE, color: FG },
  "variant:tertiary appearance:filled": SOFT_PINK,
  "variant:secondary appearance:outlined": quiet("var(--color-fg-muted)"),
  "variant:tertiary appearance:outlined": { borderColor: HALF, ...quiet("var(--color-fg-muted)") },
  "variant:secondary appearance:transparent": quiet("var(--color-fg-muted)"),
  "variant:tertiary appearance:transparent": quiet("var(--color-fg-subtle)"),
  "variant:danger appearance:filled": { ...tones("var(--color-error-hover)", "var(--color-error-active)"), borderColor: EDGE, backgroundColor: "var(--color-error)", color: "var(--color-fg-on-error)" },
  "variant:danger appearance:outlined": { ...DANGER_TONES, borderColor: "var(--color-border-danger)", color: "var(--color-error-fg)" },
  "variant:danger appearance:transparent": { ...DANGER_TONES, color: "var(--color-error-fg)" },
} as const satisfies Record<string, StyleRule>;
const BUSY = { "appearance:filled pending": OFF, "appearance:outlined pending": OFF } as const;

/** 흰 바탕이 아닌 면에서는 분홍 테두리가 옅어 검은 선을 한 겹 더한다(parts.ts의 --gum-ring). */
const FOCUSED: StyleRule = { borderColor: INK, boxShadow: "inset 0 0 0 1px var(--gum-ring, transparent)", outline: "3px solid var(--color-border-primary)", outlineOffset: "0" };
/** 바탕은 적지 않는다. 읽기 전용이면 컴포넌트가 바탕을 바꾸는데, 적으면 그 표시가 덮인다. */
const FIELD: StyleRule = { ...line(), boxShadow: "none", ":focus-within": FOCUSED };
/** 읽기 전용이 없는 칸. Select의 `big`과 `hero`처럼 컴포넌트가 바탕을 깔지 않는 것도 있다. */
const FILLED_FIELD: StyleRule = { ...FIELD, backgroundColor: SURFACE };
const FIELD_OFF: StyleRule = { borderColor: HALF, backgroundColor: "var(--color-bg-disabled)" };
/** 밑줄만 있는 칸은 밑줄이 굵어진다. */
const THICK: StyleRule = { outline: "none", boxShadow: `0 1px 0 0 ${INK}, 0 4px 0 0 var(--color-border-primary)` };
const UNDERLINED: StyleRule = { borderWidth: "0 0 1px", borderColor: INK, backgroundColor: "transparent", ":focus-within": THICK, ":focus-visible": THICK };
/** 읽기 전용이면 컴포넌트가 바탕을 바꾸는 칸. */
const { backgroundColor: _, ...LINE_ONLY } = UNDERLINED;
const OPEN_UNDERLINED: StyleRule = { ...LINE_ONLY, "--color-bg-surface": "transparent" };
/** 포커스해도 밑줄은 오류의 색으로 남는다. */
const THICK_INVALID: StyleRule = { boxShadow: "0 1px 0 0 var(--color-error-fg), 0 4px 0 0 var(--color-border-primary)" };
const UNDERLINED_INVALID: StyleRule = { borderColor: "var(--color-error-fg)", ":focus-within": THICK_INVALID, ":focus-visible": THICK_INVALID };
const FIELD_INVALID: StyleRule = { borderColor: "var(--color-error-fg)" };
const field = { base: FIELD, disabled: FIELD_OFF, invalid: FIELD_INVALID } as const;
/** 라벨이 윗선에 끼는 칸은 안쪽의 fieldset이 선을 그린다. 바깥 상자의 선은 라벨을 가로지른다. */
const FLOATING: StyleRule = { borderColor: "transparent", ":focus-within": { borderColor: "transparent", boxShadow: "none" } };
/** 라벨과 값이 겹치지 않게. */
const FLOATING_MINI: StyleRule = { height: "36px" };

const PANEL = { base: { ...line(), borderRadius: "4px", backgroundColor: SURFACE, boxShadow: raised(4) } } as const;
const BOX = { base: { ...line(), borderRadius: "4px", backgroundColor: SURFACE } } as const;
const ROW: StyleRule = { ...NO_LINE, borderRadius: "4px", color: FG };
const OPTION: StyleRule = { ...NO_LINE, borderRadius: "3px" };
const ROW_HOVER: StyleRule = { borderColor: INK, backgroundColor: SURFACE };
const HEAVY: StyleRule = { ...PICKED, fontWeight: "500", ":hover": PICKED_FILL };
const HEADING = { base: { fontWeight: "500" } } as const;

const CHECK = {
  ...line(),
  borderRadius: "6px",
  backgroundColor: SURFACE,
  boxShadow: flat(),
  ":checked": PINK_FILL,
  ":disabled": { borderColor: "var(--color-fg-disabled)", backgroundColor: "var(--color-bg-disabled)", color: "var(--color-fg-disabled)" },
} as const satisfies StyleRule;
const OFF_CHECK = { ":disabled": CHECK[":disabled"] } as const;
const DARK_CHECK: StyleRule = { ":checked": { borderColor: INK, backgroundColor: FG, color: SURFACE }, ...OFF_CHECK };
const CLEAR_CHECK: StyleRule = { ":checked": { backgroundColor: "transparent" }, ...OFF_CHECK };
/** 일부만 고른 것. */
const PARTLY: StyleRule = { ...PINK_FILL, ...OFF_CHECK };

const SERIES_FILL: Pair = [`linear-gradient(${SERIES[0]} 0 0)`, `linear-gradient(${SERIES[1]} 0 0)`];
/** 고르지 않은 색 있는 칩은 옅은 면, 고른 것은 짙은 면이다. */
const CHIP_STATUS = ["success", "warning", "error", "info"] as const;
const status = (name: string): StyleRule => ({ backgroundColor: mix(`var(--color-${name})`, 20, SURFACE) });
const summary = (name: string): StyleRule => ({ borderColor: EDGE, backgroundColor: `var(--color-${name})`, color: `var(--color-fg-on-${name})` });

/** 짙은 면의 바탕은 글자색의 반대쪽으로 옮긴다. */
const awayFromText = (name: string) => {
  const far = `oklch(from var(--color-fg-on-${name}) calc(1 - l) 0 0)`;
  return tones(mix(`var(--color-${name})`, 85, far), mix(`var(--color-${name})`, 70, far));
};

export const STYLES: ThemeInput["components"] = {
  button: { base: { letterSpacing: "-0.02em" }, ...BUTTON, ...BUSY },
  "icon-button": { ...BUTTON, "appearance:filled loading": OFF, "appearance:outlined loading": OFF },
  "toggle-button": { base: { ...PAPER_TONES, ...line(), backgroundColor: SURFACE, color: FG, boxShadow: flat(), ":disabled": OFF }, pressed: { ...PINK_FILL, ":disabled": { ...OFF, backgroundColor: "var(--color-bg-muted)" } } },
  chip: {
    base: { ...line(), ...PILL, paddingInline: "14px", backgroundColor: SURFACE, color: FG, fontWeight: "500" },
    "color:primary": { backgroundColor: PALE_PINK },
    ...Object.fromEntries(CHIP_STATUS.map((name) => [`color:${name}`, status(name)])),
    selectable: { ...PAPER_TONES, backgroundColor: SURFACE, boxShadow: flat() },
    selected: PINK_FILL,
    ...Object.fromEntries(CHIP_STATUS.map((name) => [`color:${name} selected`, { ...awayFromText(name), ...summary(name) }])),
    disabled: OFF,
  },

  card: {
    base: { ...line(), borderRadius: "4px", backgroundColor: SURFACE, boxShadow: flat() },
    "padding:large": { borderColor: HALF, borderRadius: LOOSE_CORNERS },
    "variant:elevated": { boxShadow: raised(4) },
    "variant:filled": { backgroundColor: "var(--color-bg-subtle)" },
    interactive: { ":hover": { boxShadow: raised(4) }, ":active": { boxShadow: flat() } },
    "variant:elevated interactive": { ":hover": { boxShadow: raised(8) } },
    selected: { borderColor: INK, backgroundColor: "var(--color-bg-table-row-selected)", ":hover": { backgroundColor: "var(--color-bg-table-row-selected)" } },
  },
  "card-media": { base: { borderBottomWidth: "1px", borderBottomStyle: "solid", borderBottomColor: INK } },
  "card-title": HEADING,
  "stat-value": { base: { fontWeight: "500", fontVariantNumeric: "normal", letterSpacing: "-0.03em" } },

  input: { "variant:box": FIELD, "variant:big": FIELD, "variant:hero": FIELD, "variant:line": OPEN_UNDERLINED, "variant:line invalid": UNDERLINED_INVALID, "variant:box disabled": FIELD_OFF, "variant:big disabled": FIELD_OFF, "variant:hero disabled": FIELD_OFF, "variant:box invalid": FIELD_INVALID, "variant:big invalid": FIELD_INVALID, "variant:hero invalid": FIELD_INVALID, "variant:box floating": FLOATING, "size:mini floating": FLOATING_MINI },
  select: { "variant:box": FILLED_FIELD, "variant:big": FILLED_FIELD, "variant:hero": FILLED_FIELD, "variant:line": UNDERLINED, "variant:line invalid": UNDERLINED_INVALID, "variant:box open": FOCUSED, "variant:box disabled": FIELD_OFF, "variant:box invalid": { borderColor: "var(--color-error-fg)" }, "variant:box floating": FLOATING, "size:mini floating": FLOATING_MINI },
  textarea: field,
  autocomplete: field,
  "tag-input": field,
  "date-input": field,
  "number-input": field,
  "time-input": field,
  "chat-composer": { base: { ...FILLED_FIELD, borderRadius: "4px" }, disabled: FIELD_OFF },
  "search-box-field": { base: FILLED_FIELD, active: FOCUSED },
  "number-input-button": { base: { borderColor: INK, backgroundColor: "transparent", color: FG, ":hover": { backgroundColor: PRIMARY, color: ON_PRIMARY }, ":active": { backgroundColor: YELLOW, color: EDGE }, ":disabled": { color: "var(--color-fg-disabled)" } } },
  "file-input": {
    base: { borderWidth: "1px", borderStyle: "dashed", borderColor: INK, borderRadius: "4px", backgroundColor: SURFACE, boxShadow: flat(), ":hover": { borderStyle: "solid", backgroundColor: "var(--color-bg-subtle)" } },
    invalid: { borderColor: "var(--color-error-fg)" },
    disabled: { ...OFF, borderStyle: "dashed" },
    dragging: { ...PICKED, borderStyle: "solid", boxShadow: raised(4, SHADE) },
  },
  "file-input-item": { base: { ...line(), borderRadius: "4px" } },
  "segmented-code-input-cell": {
    "variant:box": { ...line(), borderRadius: "4px", backgroundColor: SURFACE, boxShadow: flat() },
    "variant:box invalid": { borderColor: "var(--color-error-fg)" },
    "variant:box disabled": FIELD_OFF,
    "variant:box active": { ...PICKED, boxShadow: raised(4, SHADE) },
  },
  "editable-text": { base: { borderRadius: "4px", ":hover": { backgroundColor: "transparent", boxShadow: `0 0 0 1px ${INK}` } } },
  "copyable-text": { base: { borderRadius: "4px", color: FG, ":hover": { backgroundColor: "transparent", boxShadow: `0 0 0 1px ${INK}` } } },

  checkbox: {
    base: CHECK,
    "variant:circle": PILL,
    "color:secondary": DARK_CHECK,
    "color:neutral": DARK_CHECK,
    "variant:lineTransparent": { ":checked": { borderColor: INK, backgroundColor: PALE_PINK, color: FG }, ...OFF_CHECK },
    "variant:lineTransparent color:secondary": CLEAR_CHECK,
    "variant:lineTransparent color:neutral": CLEAR_CHECK,
  },
  "checkbox-group-box": { base: CHECK, indeterminate: PARTLY, invalid: { borderColor: "var(--color-error-fg)" } },
  "table-checkbox": { base: CHECK, indeterminate: PARTLY },
  // 줄 전체가 아니라 동그라미만 고른 것을 나타낸다.
  radio: { base: { borderWidth: "0", paddingInline: "0", backgroundColor: "transparent", ":checked": { backgroundColor: "transparent" }, ":hover": { backgroundColor: "transparent" }, ":disabled": { backgroundColor: "transparent" } } },
  "radio-indicator": { base: { ...line(), width: "22px", height: "22px", backgroundColor: SURFACE, boxShadow: flat(), ":checked": PINK_FILL, ":disabled": { borderColor: "var(--color-fg-disabled)", backgroundColor: "var(--color-bg-disabled)" } } },
  "radio-dot": { base: { width: "16px", height: "16px", backgroundColor: ON_PRIMARY, ":disabled": { backgroundColor: "var(--color-fg-disabled)" } } },
  switch: { base: { ...line(), backgroundColor: SURFACE, ":checked": { borderColor: EDGE, backgroundColor: PRIMARY }, ":disabled": { boxShadow: "none", borderColor: "var(--color-fg-disabled)", backgroundColor: "var(--color-bg-disabled)" } } },
  "switch-thumb": { base: { ...line(EDGE), backgroundColor: FG, boxShadow: "none", ":checked": { backgroundColor: "#fff" }, ":disabled": { borderColor: "transparent", backgroundColor: "var(--color-fg-disabled)" } } },
  "segmented-control": { base: { ...line(), borderRadius: "4px", backgroundColor: SURFACE, boxShadow: "none" } },
  "segmented-control-indicator": { base: { ...line(EDGE), borderRadius: "3px", backgroundColor: PRIMARY } },
  "segmented-control-option": { base: { ":checked": { color: ON_PRIMARY, fontWeight: "500" }, ":disabled": { color: "var(--color-fg-disabled)" } } },
  "tabs-list": { base: { gap: "8px", flexWrap: "wrap", borderWidth: "0" } },
  "tabs-tab": {
    base: { ...NO_LINE, ...PILL, margin: "0", padding: "8px 14px", fontSize: "16px", lineHeight: "22px", color: FG, ":hover": { borderColor: INK }, ":disabled": { borderColor: "transparent", color: "var(--color-fg-disabled)" } },
    selected: { borderColor: INK, backgroundColor: SURFACE },
  },
  "stepper-marker": {
    base: { ...line(), backgroundColor: SURFACE, color: FG, fontWeight: "500" },
    "status:completed": PINK_FILL,
    "status:current": { backgroundColor: FG, color: SURFACE },
    "status:skipped": { borderStyle: "dashed" },
    "status:skipped-pending": { borderStyle: "dashed" },
  },
  "carousel-indicator": { base: { ...line(), backgroundColor: SURFACE }, current: { borderColor: EDGE, backgroundColor: PRIMARY } },
  rating: { base: { "--color-warning": FG }, disabled: { "--color-icon-disabled": "var(--color-fg-disabled)", "--color-border-default": "var(--color-fg-disabled)" } },

  progress: { base: { ...line(), height: "16px", borderRadius: "4px", backgroundColor: SURFACE } },
  "progress-bar": { base: { borderRadius: "0", borderInlineEndWidth: "1px", borderInlineEndStyle: "solid", borderInlineEndColor: EDGE, backgroundColor: PRIMARY } },
  "level-meter-segment": {
    base: { ...line(), borderRadius: "0", backgroundColor: SURFACE },
    lit: { borderColor: EDGE, backgroundColor: PRIMARY },
    "tone:warning lit": { backgroundColor: YELLOW },
    "tone:danger lit": { backgroundColor: RED },
  },

  menu: PANEL,
  "select-panel": PANEL,
  popover: PANEL,
  "picker-panel": PANEL,
  "suggestion-panel": PANEL,
  "search-box-panel": PANEL,
  "chart-tooltip": { base: { ...PANEL.base, color: FG } },
  "loading-overlay-indicator": { base: { ...PANEL.base, padding: "14px 18px" } },
  "menu-item": { base: { ...OPTION, ":hover": PICKED, ":focus-visible": PICKED }, danger: { ":hover": { color: "var(--color-error-fg)" }, ":focus-visible": { color: "var(--color-error-fg)" } }, disabled: { ":focus-visible": { ...ROW_HOVER, color: "var(--color-fg-disabled)" } } },
  "select-option": { base: OPTION, active: PICKED },
  "suggestion-option": { base: OPTION, active: PICKED },
  "search-box-option": { base: { ...OPTION, ":hover": PICKED }, selected: PICKED },
  "search-box-chip": { base: { ...PICKED, ":hover": PICKED_FILL } },
  tooltip: { base: { ...ON_BLACK, backgroundColor: EDGE, ...line(), borderRadius: "4px", padding: "6px 10px", fontSize: "14px" } },
  "slider-tooltip": { base: { ...line(), borderRadius: "4px" } },
  "info-tooltip": { base: { boxShadow: `0 0 0 1px ${EDGE}` } },
  "info-tooltip-content": { base: { ...ON_BLACK, "--color-bg-tooltip": EDGE, ...line(), borderRadius: "4px", padding: "8px 12px", boxShadow: "none" } },

  modal: { base: { ...line(), borderRadius: LOOSE_CORNERS, boxShadow: raised(8, PRIMARY) } },
  "modal-header": { base: { borderBottomWidth: "1px", borderBottomStyle: "solid", borderBottomColor: INK, padding: "16px 24px" } },
  "modal-title": { base: { fontSize: "20px", fontWeight: "500" } },
  "modal-sub-view": { "variant:drawer": { borderLeftWidth: "1px", borderLeftStyle: "solid", borderLeftColor: INK, boxShadow: "none" } },
  "command-palette": { base: { ...line(), borderRadius: LOOSE_CORNERS, boxShadow: raised(8, PRIMARY) } },
  drawer: { base: { borderLeftWidth: "1px", borderLeftStyle: "solid", borderLeftColor: INK, boxShadow: "none" } },
  "drawer-header": { base: { borderBottomWidth: "1px", borderBottomStyle: "solid", borderBottomColor: INK } },
  "drawer-title": HEADING,
  "bottom-sheet": { base: { ...line(), borderBottomWidth: "0", borderRadius: "24px 24px 0 0", boxShadow: "none" } },
  "bottom-sheet-title": HEADING,
  toast: { base: { ...line(), width: "fit-content", maxWidth: "calc(100vw - 32px)", borderRadius: "4px", fontWeight: "500", boxShadow: raised(4) } },
  "action-toast": { base: { ...line(), borderRadius: "4px", boxShadow: raised(4, PRIMARY) } },
  // 사진 뒤는 밝은 화면에서도 검다.
  lightbox: { base: { ...ON_BLACK, color: "#fff" } },
  "lightbox-backdrop": { base: { backgroundColor: "#000" } },
  "lightbox-control": { base: { ...line("#fff"), borderRadius: "4px", backgroundColor: "#000", color: "#fff", ":hover": { backgroundColor: PRIMARY, color: ON_PRIMARY }, ":disabled": { borderColor: "#757573", color: "#8c8c88" } } },

  "table-row": { selected: { boxShadow: "none" } },
  "table-header": { base: { backgroundColor: "var(--color-bg-subtle)" } },
  "table-header-cell": { base: { borderColor: INK, borderBottomWidth: "1px", borderBottomStyle: "solid", backgroundColor: "var(--color-bg-subtle)", color: FG, fontWeight: "500" } },
  "pagination-button": {
    base: { ...NO_LINE, ...PILL, backgroundColor: "transparent", color: FG, fontWeight: "500", ":hover": ROW_HOVER, ":disabled": { borderColor: "transparent", backgroundColor: "transparent", color: "var(--color-fg-disabled)" } },
    current: { ...PINK_FILL, ":hover": PINK_FILL },
  },
  "toolbar-summary-item": { base: { ...line(), ...PILL, backgroundColor: SURFACE, color: FG, fontWeight: "500" }, "variant:success": summary("success"), "variant:error": summary("error"), "variant:warning": summary("warning"), "variant:info": summary("info") },
  "picker-day-marker": { base: { ...NO_LINE, borderRadius: "4px" }, selected: { borderColor: EDGE, backgroundColor: PRIMARY } },
  "picker-month": {
    base: { borderRadius: "4px", color: FG, fontWeight: "500" },
    selected: { color: PINK_FILL.color },
    disabled: { color: "var(--color-fg-disabled)" },
  },
  "picker-month-marker": { base: { ...NO_LINE, backgroundColor: "transparent" }, selected: PINK_FILL },
  "picker-navigation": { base: { ...NO_LINE, ...PILL, backgroundColor: "transparent", color: FG, ":hover": { borderColor: INK } } },

  "tree-view-item": { base: { ...ROW, ":hover": ROW_HOVER }, selected: HEAVY, disabled: { color: "var(--color-fg-disabled)" } },
  "side-nav-item": { base: { ...ROW, ":hover": ROW_HOVER }, current: HEAVY, disabled: { color: "var(--color-fg-disabled)" } },
  "command-palette-item": { base: ROW, active: HEAVY, disabled: { color: "var(--color-fg-disabled)" } },
  "list-item": { interactive: { ...ROW, ":hover": { backgroundColor: "var(--color-bg-subtle)" } }, selected: { ...HEAVY, borderRadius: "4px" } },
  "breadcrumbs-item": { base: { color: FG, textDecorationLine: "underline", textUnderlineOffset: "3px", ":hover": { backgroundColor: PRIMARY, color: ON_PRIMARY, textDecorationLine: "none" } }, current: { textDecorationLine: "none", ":hover": { backgroundColor: "transparent", color: FG } } },
  accordion: { base: { ...line(), borderRadius: "4px", backgroundColor: SURFACE } },
  "accordion-trigger": { base: { padding: "16px", fontSize: "16px", fontWeight: "400", color: FG, ":hover": { backgroundColor: "var(--color-bg-subtle)" }, ":disabled": { color: "var(--color-fg-disabled)" } } },
  "accordion-content": { base: { padding: "0 16px 18px", fontSize: "16px" } },

  "chat-bubble": { base: { ...line(), borderRadius: "16px", backgroundColor: SURFACE, color: FG }, "side:sent": PICKED, plain: { borderColor: "transparent", borderRadius: "0", backgroundColor: "transparent" } },
  "chat-typing": { base: { ...line(), borderRadius: "16px", backgroundColor: SURFACE } },
  "chat-scroll-button": { base: { ...PAPER_TONES, ...line(), backgroundColor: SURFACE, color: FG, boxShadow: flat() } },
  "speed-dial-trigger": { base: { ...PINK_TONES, ...line(EDGE), backgroundColor: PRIMARY, color: ON_PRIMARY, boxShadow: flat() }, open: { ...tones("#dfe12f", "#c9cb2a"), backgroundColor: YELLOW, color: EDGE } },
  "speed-dial-label": { base: { ...line(), backgroundColor: EDGE } },
  "speed-dial-action": { base: { ...PAPER_TONES, ...line(), backgroundColor: SURFACE, color: FG, boxShadow: flat() } },

  badge: {
    base: { ...line(EDGE), ...PILL, fontWeight: "500" },
    "color:neutral": { borderColor: INK, backgroundColor: "var(--color-bg-muted)", color: FG },
    "color:secondary": { borderColor: INK, backgroundColor: "var(--color-bg-muted)", color: FG },
    "variant:weak": { borderColor: INK },
    "variant:weak color:neutral": { backgroundColor: SURFACE },
    "variant:weak color:secondary": { backgroundColor: SURFACE },
  },
  alert: { base: { ...line(), borderRadius: "4px", color: FG }, "color:success": status("success"), "color:warning": status("warning"), "color:error": status("error"), "color:info": status("info") },
  "alert-title": HEADING,
  "alert-body": { base: { color: FG } },
  avatar: { base: { ...line(EDGE), backgroundColor: YELLOW, color: EDGE, fontWeight: "500" } },
  "empty-state-icon": { base: { ...line(EDGE), borderRadius: "4px", backgroundColor: YELLOW, color: EDGE } },
  "empty-state-title": HEADING,
  skeleton: { base: { borderRadius: "4px" } },
  "timeline-marker": { base: line(EDGE), "color:primary icon": { backgroundColor: PRIMARY, color: ON_PRIMARY } },
  "status-dot-mark": { base: { boxShadow: `0 0 0 1px ${EDGE}` } },
  "transfer-list-pane": BOX,
  "table-page-layout-card": BOX,
  "code-block": BOX,
  "code-diff": BOX,
  "code-block-title": { base: { borderBottomWidth: "1px", borderBottomStyle: "solid", borderBottomColor: INK, backgroundColor: "var(--color-bg-subtle)", color: FG } },
  "code-diff-header": { base: { borderBottomWidth: "1px", borderBottomStyle: "solid", borderBottomColor: INK, backgroundColor: "var(--color-bg-subtle)", color: FG } },
  "code-block-line": { highlighted: { backgroundColor: YELLOW, color: EDGE } },
  "kbd-key": { base: { ...line(), borderRadius: "4px", backgroundColor: SURFACE, color: FG, boxShadow: `1px 1px 0 0 ${INK}` } },
  "split-pane-handle": { base: { backgroundColor: INK } },
  "error-boundary-button": { base: line(EDGE) },

  "chart-grid": { base: { backgroundColor: mix(FG, 14) }, zero: { backgroundColor: HALF } },
  "chart-bar": { base: { ...line(EDGE), background: SERIES_FILL } },
  // 분홍 선은 흰 바탕에서 옅어 검은 윤곽을 두른다.
  "chart-lines": { base: { overflow: "visible", filter: `drop-shadow(0 1px 0 ${EDGE}) drop-shadow(0 -1px 0 ${EDGE})` } },
  "chart-line": { base: { stroke: SERIES } },
  "chart-area": { base: { background: SERIES_FILL } },
  // 바깥 상자가 마스크로 잘라, 윤곽이 들어갈 만큼 조각을 줄인다.
  "chart-marks": { "type:pie": { filter: [["1px 0", "-1px 0", "0 1px", "0 -1px"].map((at) => `drop-shadow(${at} 0 ${EDGE})`).join(" "), "none"] } },
  "chart-slice": { base: { scale: "0.98", background: SERIES_FILL } },
  "chart-point": { base: { background: SERIES_FILL, boxShadow: `0 0 0 1px ${EDGE}` } },
  "chart-swatch": { base: { background: SERIES_FILL, boxShadow: `0 0 0 1px ${EDGE}` } },
};
