import type { StyleRule, ThemeInput } from "@/theme";

/** 색 말고 바꾸는 모양. 제목은 기울인 굵은 글꼴이고, 창과 카드에는 선만 두른다. */

const TITLE: StyleRule = { fontFamily: "var(--font-display)", fontWeight: "800", letterSpacing: "-0.01em" };
const BOLD = { base: { fontWeight: "700" } } as const;
const PANEL = { base: { borderColor: "var(--synth-edge, var(--color-border-default))", borderRadius: "8px" } } as const;
const WINDOW = { base: { borderColor: "var(--synth-edge, var(--color-border-default))", borderRadius: "12px" } } as const;

export const STYLES: ThemeInput["components"] = {
  heading: { base: TITLE },
  "page-title": { base: TITLE },
  "card-title": { base: { ...TITLE, fontSize: "19px" } },
  "modal-title": { base: { ...TITLE, fontSize: "21px" } },
  "drawer-title": { base: { ...TITLE, fontSize: "20px" } },
  "bottom-sheet-title": { base: { ...TITLE, fontSize: "20px" } },
  "stat-value": { base: { ...TITLE, letterSpacing: "-0.03em" } },
  "alert-title": BOLD,
  button: BOLD,
  badge: { base: { fontWeight: "700", borderRadius: "4px" } },
  "table-header-cell": BOLD,
  "segmented-control-option": BOLD,
  card: { base: { borderRadius: "10px" }, "variant:elevated": { backgroundColor: "var(--color-bg-subtle)" } },
  menu: PANEL,
  "select-panel": PANEL,
  popover: PANEL,
  "picker-panel": PANEL,
  "suggestion-panel": PANEL,
  "search-box-panel": PANEL,
  "chart-tooltip": PANEL,
  "info-tooltip-content": { base: { borderRadius: "8px", backgroundColor: "var(--color-bg-subtle)", color: "var(--color-fg-default)" } },
  modal: WINDOW,
  "command-palette": WINDOW,
  // 밑줄 위로 벌어지는 네온 선의 자리를 비운다.
  "tabs-tab": { base: { fontWeight: "700", paddingBottom: "22px" }, selected: { borderColor: "transparent" } },
};
