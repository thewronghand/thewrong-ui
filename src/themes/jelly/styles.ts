import type { StyleRule, ThemeInput } from "@/theme";

import { CHOSEN, ERROR, FACE, FG, GRAY, LINE, ON_ERROR_FACE, ON_FACE, ON_FACE_TEXT, PRIMARY, SOFT_TEXT, SPEECH, SURFACE, tint, type Pair } from "./colors";
import { REST } from "./drops";

/**
 * 움직이지 않는 모양: 면, 반경, 여백. 상태를 나타내지 않는 선은 지우거나 옅게 둔다.
 * 회색 상자는 GRAY를 쓴다.
 */

/** 메뉴처럼 화면 가까이에 뜨는 패널. */
const PANEL_SHADOW: Pair = [`0 0 0 1px ${tint(FG, 5)}, 0 14px 36px -10px #3a16202e, 0 2px 6px #3a16200d`, "0 0 0 1px #ffffff0f, 0 16px 36px -10px #00000080"];
/** 어두운 화면에서는 패널을 카드보다 밝히므로, 마우스를 올린 칸의 바탕도 함께 밝힌다. */
const RAISED: Record<string, Pair> = { "--color-bg-surface": ["#ffffff", "#2f282b"], "--color-bg-subtle": ["#f4eeee", "#40373a"], "--color-bg-muted": ["#ece5e5", "#4c4246"] };
const panel = (style: StyleRule = {}) => ({ base: { borderColor: "transparent", borderRadius: "20px", boxShadow: PANEL_SHADOW, ...RAISED, ...style } });
const item = { base: { alignItems: "center", minHeight: "38px", borderRadius: "14px", padding: "8px 12px" } };
/**
 * 버튼의 호버와 누름. 버튼은 카드, 패널, 고른 카드처럼 색이 다른 면에 놓이므로 정해 둔 색 대신 있던 바탕에 섞는다.
 * 바탕이 진해진 만큼 글자도 글자색 쪽으로 옮긴다.
 */
const pressable = (color: string, [hover, active]: [number, number], base?: string, text?: string | Pair): StyleRule => ({
  ":hover": { backgroundColor: tint(color, hover, base), ...(text && { color: text }) },
  ":active": { backgroundColor: tint(color, active, base), ...(text && { color: text }) },
});
const STRONG = tint(FG, 84);
const STRONG_ERROR = tint("var(--color-error-fg)", 60, FG);
const BUTTON = {
  "appearance:outlined": { fontWeight: "600", borderColor: tint(FG, 13) },
  "variant:primary appearance:outlined": { borderColor: tint(PRIMARY, 48), backgroundColor: tint(PRIMARY, 10, SURFACE), ...pressable(PRIMARY, [28, 42], SURFACE) },
  "variant:secondary appearance:outlined": pressable(FG, [6, 12], SURFACE, STRONG),
  "variant:tertiary appearance:outlined": pressable(FG, [6, 12], SURFACE, STRONG),
  "variant:danger appearance:outlined": { borderColor: tint(ERROR, 34), ...pressable(ERROR, [12, 22], SURFACE, STRONG_ERROR) },
  "appearance:transparent": { fontWeight: "600" },
  "variant:primary appearance:transparent": pressable(FG, [6, 12]),
  "variant:secondary appearance:transparent": pressable(FG, [6, 12], undefined, STRONG),
  "variant:tertiary appearance:transparent": pressable(FG, [6, 12], undefined, STRONG),
  "variant:danger appearance:transparent": pressable(ERROR, [12, 22], undefined, STRONG_ERROR),
  "appearance:filled": { fontWeight: "600", ":disabled": { backgroundColor: tint(FG, 4) } },
  "variant:secondary appearance:filled": {
    backgroundColor: tint(PRIMARY, 26, SURFACE),
    // 바탕이 진해지는 만큼 글자도 진해져야, 이어받은 테마의 짙은 강조색에서도 읽힌다.
    color: ["var(--color-fg-accent)", tint("var(--color-primary-fg)", 65, FG)],
    // 어두운 화면에서는 분홍이 밝아 많이 섞으면 밝은 글자가 묻힌다.
    ":hover": { backgroundColor: [tint(PRIMARY, 40, SURFACE), tint(PRIMARY, 35, SURFACE)], color: [tint("var(--color-fg-accent)", 70, FG), FG] },
    ":active": { backgroundColor: [tint(PRIMARY, 54, SURFACE), tint(PRIMARY, 44, SURFACE)], color: [tint("var(--color-fg-accent)", 40, FG), FG] },
  },
  "variant:tertiary appearance:filled": { backgroundColor: GRAY, color: FG, ...pressable(FG, [6, 12], GRAY) },
  // 어두운 화면에서는 붉은색을 조금 섞으면 secondary와 색이 같아진다.
  "variant:danger appearance:filled": {
    backgroundColor: [tint(ERROR, 14, GRAY), "#742f2d"],
    color: STRONG_ERROR,
    ":hover": { backgroundColor: [tint(ERROR, 21, GRAY), "#843735"] },
    ":active": { backgroundColor: [tint(ERROR, 28, GRAY), "#943f3c"] },
  },
} as const;
/** 읽는 것을 담는 면. 바탕이 짙어진 만큼 안의 회색과 선, 옅은 글도 더 짙게 한다. */
const SOFT_FACE: Record<string, Pair> = { "--color-bg-faint": ["#f5f0f0", "#3f373a"], "--color-bg-subtle": ["#ebe2e3", "#4d4448"], "--color-bg-muted": ["#e0d6d8", "#584d51"], "--color-border-subtle": ["#ddd3d5", "#564b4f"], "--color-fg-subtle": [tint(FG, 70), tint(FG, 84)] };
/** 고른 항목. 옆에 붙는 옅은 글도 분홍 위에서 읽히게 진하게 한다. */
const CHOSEN_FACE = { backgroundColor: CHOSEN, ...SOFT_TEXT };
/** 안에 분홍 테두리가 번지는 입력칸. 누르는 것은 면이고 쓰는 곳은 흰 바닥이다. */
const field = (style: StyleRule = {}) => ({ base: style, disabled: { borderColor: "transparent", backgroundColor: tint(FG, 5) } });
/** 테두리 없이 상태 색의 옅은 면만 남긴다. */
const STATUS_BOX = { base: { borderColor: "transparent", "--color-neutral-subtle": GRAY } };
const CLOSE = { base: { borderRadius: "12px", padding: "6px", backgroundColor: tint(FG, 6) } };

const PALE_BADGE: StyleRule = { backgroundColor: tint(FG, 8, GRAY), color: FG };

export const STYLES: ThemeInput["components"] = {
  button: BUTTON,
  "icon-button": BUTTON,
  rating: { base: { "--color-warning": PRIMARY, "--color-border-default": tint(FG, 18) } },
  "segmented-control": { base: { borderColor: "transparent", backgroundColor: GRAY, "--color-fg-muted": tint(FG, 78) } },
  // 표시는 컨트롤 전체를 덮고 고른 칸만 남겨 그린다(pick.ts). 단색으로 적으면 axe가 오려 낸 것을 모르고 나머지 칸의 글자까지 이 색 위에 있다고 잰다.
  "segmented-control-indicator": { base: { background: `linear-gradient(${PRIMARY}, ${PRIMARY})` } },
  "segmented-control-option": { base: { ":checked": { color: "var(--color-fg-on-primary)" } } },
  // 끝을 모르는 막대의 빗금은 진한 글자색으로 그려진다. 몸통과 같은 색으로 바꿔 옅은 바탕 위의 분홍 빗금으로 만든다.
  "progress-bar": { base: { "--color-primary-fg": PRIMARY } },
  progress: { base: { backgroundColor: REST } },
  "level-meter": { base: { height: "30px", gap: "3px" } },

  menu: panel({ padding: "6px", "--color-primary-subtle": CHOSEN }),
  "menu-item": item,
  "menu-separator": { base: { margin: "6px 12px" } },
  select: {
    "variant:box": { borderColor: "transparent", backgroundColor: GRAY, "--color-fg-subtle": tint(FG, 78), fontWeight: "500", ":focus-visible": { borderColor: "var(--color-focus-primary)", boxShadow: "0 0 0 1px var(--color-focus-primary)" } },
    "variant:box disabled": { backgroundColor: tint(FG, 5) },
    "variant:box open": { backgroundColor: tint(PRIMARY, 34, SURFACE) },
    "variant:box invalid": { borderColor: ERROR, "--color-fg-danger": STRONG_ERROR },
    "variant:box floating": { borderColor: "transparent" },
  },
  "select-panel": panel(),
  "select-list": { base: { padding: "6px", "--color-primary-subtle": CHOSEN } },
  "select-option": item,
  popover: panel(),
  tooltip: { base: { ...ON_FACE, borderRadius: "13px", padding: "7px 12px", fontSize: "13px", fontWeight: "600" } },

  // 토스트의 색은 ActionToast와 함께 쓰므로 토스트에만 적는다.
  toast: {
    base: {
      ...ON_FACE,
      "--color-bg-toast": FACE,
      "--color-fg-toast": ON_FACE_TEXT,
      "--color-fg-toast-muted": tint("var(--color-fg-toast)", 45),
      "--color-fg-toast-hover": "var(--color-fg-toast)",
      width: "fit-content",
      maxWidth: "calc(100vw - 32px)",
      borderRadius: "20px",
      padding: "10px 14px 10px 16px",
      fontWeight: "600",
      boxShadow: "0 12px 28px -12px #3a162066",
    },
    "type:error": { ...ON_ERROR_FACE, "--color-bg-toast": SPEECH.error, "--color-fg-toast": SPEECH.errorText },
  },
  // 방울은 토스트의 형제라 색을 따로 적는다.
  splash: { "of:toast": { "--color-bg-toast": FACE }, "of:toast type:error": { "--color-bg-toast": SPEECH.error } },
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

  input: {
    ...field(),
    "variant:line": { borderRadius: "0", "--color-bg-surface": "transparent" },
    "variant:big": { borderRadius: "17px" },
    "variant:hero": { borderRadius: "19px" },
  },
  textarea: field(),
  autocomplete: field(),
  "tag-input": field(),
  "date-input": field({ borderRadius: "var(--radius-control-small)" }),
  "time-input": field(),
  "number-input": field(),
  "chat-composer": field({ borderRadius: "20px" }),
  "segmented-code-input-cell": {
    "variant:line": { borderRadius: "0" },
    "variant:box disabled": { borderColor: "transparent", backgroundColor: tint(FG, 5) },
  },
  "editable-text": { base: { borderRadius: "10px", ":hover": { backgroundColor: tint(FG, 6) } } },

  "suggestion-panel": panel({ padding: "6px" }),
  "suggestion-option": { base: { borderRadius: "14px", padding: "9px 12px" }, active: CHOSEN_FACE },
  "search-box-panel": panel({ padding: "6px" }),
  "search-box-option": { base: { borderRadius: "14px", padding: "8px 12px" } },
  "picker-panel": panel(),
  "command-palette": panel({ borderRadius: "26px" }),
  "command-palette-item": { base: { borderRadius: "14px", padding: "9px 12px" }, active: CHOSEN_FACE },

  "speed-dial-trigger": { base: { boxShadow: PANEL_SHADOW } },
  "speed-dial-action": { base: { borderColor: "transparent", boxShadow: PANEL_SHADOW, ...RAISED } },

  "side-nav-item": { base: { fontWeight: "500" }, current: { ...CHOSEN_FACE, color: FG, fontWeight: "600" } },
  "tree-view-item": { base: { borderRadius: "12px" }, selected: { ...CHOSEN_FACE, color: FG, fontWeight: "600" } },
  "list-item": { selected: CHOSEN_FACE },
  "stepper-marker": {
    "status:completed": { borderColor: "transparent", backgroundColor: tint(PRIMARY, 40, SURFACE), color: FG },
    "status:current": { borderColor: "transparent" },
    // 세로일 때 뒤로 지나는 선을 가려야 하므로, 투명해지면 안 된다.
    "status:pending": { borderColor: "transparent", backgroundColor: GRAY, color: tint(FG, 78) },
    "status:skipped": { borderColor: tint(FG, 55) },
    "status:skipped-pending": { borderColor: tint(FG, 55) },
  },
  // 링이 채움에 붙으면 어두운 화면에서 같은 색이라 묻히므로 바닥색 틈을 둔다.
  "pagination-button": { base: { minWidth: "28px", borderRadius: "11px", fontFamily: "var(--font-control)" }, current: { backgroundColor: PRIMARY, color: "var(--color-fg-on-primary)", ":focus-visible": { boxShadow: `0 0 0 2px ${SURFACE}, 0 0 0 4px var(--color-focus-primary)` } } },
  "carousel-indicator": { current: { backgroundColor: LINE } },
  "picker-day": { base: { borderRadius: "12px" } },
  "picker-day-marker": { base: { borderRadius: "12px" } },
  "picker-month": { base: { borderRadius: "13px" }, between: { "--color-bg-muted": tint(PRIMARY, 34) } },
  "picker-navigation": { base: { borderColor: "transparent", borderRadius: "11px", backgroundColor: tint(FG, 6) } },

  accordion: { base: { borderTopColor: "transparent" } },
  "accordion-trigger": { base: { borderRadius: "14px" } },
  "chat-bubble": { base: { borderRadius: "19px" }, "side:sent": { ...ON_FACE, borderBottomRightRadius: "7px", backgroundColor: FACE, color: ON_FACE_TEXT }, "side:received": { borderBottomLeftRadius: "7px" }, plain: { borderRadius: "0" } },
  "chat-typing": { base: { borderRadius: "19px" } },
  "chat-scroll-button": { base: { borderColor: "transparent", boxShadow: PANEL_SHADOW } },
  "lightbox-backdrop": { base: { backgroundColor: "#241c1f" } },
  "info-tooltip-content": { base: { ...ON_FACE, borderRadius: "14px", padding: "9px 13px", fontWeight: "500" } },
  "empty-state-icon": { base: { borderRadius: "36%", backgroundColor: tint(PRIMARY, 34), color: "var(--color-primary-fg)" } },
  "file-input": {
    base: { borderColor: tint(FG, 20), borderRadius: "22px" },
    invalid: { borderColor: "var(--color-border-danger)", backgroundColor: tint(ERROR, 7, SURFACE) },
    disabled: { borderColor: tint(FG, 10), backgroundColor: tint(FG, 5) },
    dragging: { borderColor: LINE, backgroundColor: tint(PRIMARY, 34, SURFACE) },
  },
  "file-input-item": { base: { borderColor: "transparent", borderRadius: "14px", backgroundColor: GRAY, "--color-bg-subtle": tint(FG, 10), "--color-fg-subtle": tint(FG, 78) } },
  spinner: { base: { color: LINE } },
  skeleton: { base: { borderRadius: "10px" } },

  // 안에 단추나 칩을 담으므로 그것들의 회색과 선을 한 단계 더 짙게 한다.
  alert: { base: { borderColor: "transparent", "--color-neutral-subtle": ["#efe8e8", "#463d41"], "--color-fg-subtle": [tint(FG, 78), tint(FG, 84)], "--color-bg-muted": ["#dfd6d8", "#5f5458"], "--color-bg-disabled": ["#dfd6d8", "#5f5458"], "--color-border-subtle": ["#ddd3d5", "#64595d"] } },
  chip: STATUS_BOX,
  // 링을 버튼 안쪽에 그리므로 분홍 위의 글자색을 쓴다.
  "toggle-button": { pressed: { "--color-focus-primary": "var(--color-fg-on-primary)" } },
  badge: { "variant:weak": STATUS_BOX.base, "variant:fill color:neutral": PALE_BADGE, "variant:fill color:secondary": PALE_BADGE, "variant:fill color:error": { backgroundColor: tint(ERROR, 56, "#fff"), color: "#3d0f12" } },
  "timeline-marker": { icon: { borderColor: "transparent" } },
  "kbd-key": { base: { borderColor: "transparent", borderRadius: "7px", backgroundColor: tint(FG, 8, GRAY), color: tint(FG, 84) } },
  card: {
    "variant:filled": SOFT_FACE,
    "variant:filled interactive": { ":hover": { backgroundColor: ["#eee7e8", "#4a4145"] } },
    selected: { backgroundColor: tint(PRIMARY, 14, SURFACE), "--color-bg-subtle": ["#f4e9eb", "#4b3f43"], "--color-bg-muted": ["#ebdee0", "#564a4e"], "--color-border-subtle": ["#e8dadd", "#5c4f53"] },
    "selected interactive": { ":hover": { backgroundColor: [tint(PRIMARY, 26, SURFACE), tint(PRIMARY, 20, SURFACE)] } },
  },
  // 옅은 카드 안에서도 갈리게 카드보다 짙다.
  "code-block": { base: { borderColor: "transparent", "--color-bg-faint": ["#e2d9db", "#292325"], "--color-bg-subtle": ["#d6cbce", "#3d3437"], "--color-border-subtle": tint(FG, 10), "--color-fg-subtle": tint(FG, 78) } },
  // 카드 위의 표가 너무 어두워지지 않는 만큼만 진하게 한다.
  table: { "variant:striped": { "--color-bg-table-row-odd": ["#f5f1f1", "#332c2f"] } },
  "table-header-cell": { base: { borderRightWidth: "0" } },
  "table-cell": { base: { borderRightWidth: "0" } },
};
