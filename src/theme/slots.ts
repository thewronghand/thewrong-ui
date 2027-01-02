/**
 * 테마가 모양을 바꿀 수 있는 자리(이름표) 목록. 화면에는 `data-ui="button"`처럼 붙는다.
 *
 * 이름, 속성, 상태는 공개 API다. 지우거나 바꾸면 사용자의 테마가 조용히 풀리므로
 * tests/fixtures/style-slots.json이 고정한다. 새로 더하는 것은 `npm run check:components -- --write`로 기록한다.
 */

import type { CustomVariant } from "./index";

export interface SlotDefinition {
  /** 이 자리를 그리는 컴포넌트 폴더. 문서도 이 폴더에 싣는다. */
  of: string;
  /** 값이 정해진 속성. `"variant:primary"`로 고른다. */
  values?: Readonly<Record<string, readonly string[]>>;
  /** 켜지고 꺼지는 상태. `"selected"`로 고른다. */
  states?: readonly string[];
  /**
   * 실제 입력 요소가 따로 있는 자리. `:hover`, `:checked`, `:disabled`를 그 입력 요소에서 읽는다.
   * sibling은 입력 바로 뒤의 형제, inside는 그 형제의 안쪽이다.
   */
  control?: "sibling" | "inside";
  /** 테마가 새 값을 더할 수 있는 속성. 컴포넌트는 모르는 값을 기본 모양으로 그린다. */
  open?: string;
  /** 컴포넌트가 그려진 요소에 바로 붙였다 떼거나, 값이 없을 수 있어 `data-*`로 직접 적는 속성과 상태. `slot()`에는 넘기지 않는다. */
  direct?: readonly string[];
}

const TOAST_TYPES = ["success", "error", "loading", "blank"] as const;
const SIZES = ["mini", "small", "medium", "large"] as const;
const FIELD_VARIANTS = ["box", "line", "big", "hero"] as const;
const BUTTON_VARIANTS = ["primary", "secondary", "tertiary", "danger"] as const;
const APPEARANCES = ["filled", "outlined", "transparent", "link"] as const;
const STATUS_COLORS = ["neutral", "primary", "success", "warning", "error", "info"] as const;
const STATUS_TEXT_COLORS = ["neutral", "success", "warning", "error", "info"] as const;
const TEXT_COLORS = ["default", "muted", "subtle", "accent", "success", "warning", "error", "inherit"] as const;
const GAPS = ["none", "xsmall", "small", "medium", "large", "xlarge"] as const;
const ORIENTATIONS = ["horizontal", "vertical"] as const;
/** 떠 있는 것이 실제로 뜬 쪽. 자리가 모자라 뒤집혔으면 뒤집힌 쪽이다. */
const SIDES = ["top", "right", "bottom", "left"] as const;
const CHART_COLORS = ["1", "2", "3", "4", "5", "6", "neutral", "success", "warning", "error", "info"] as const;
const STEP_STATUSES = ["completed", "current", "pending", "skipped", "skipped-pending"] as const;

export const SLOTS = {
  accordion: { of: "accordion" },
  "accordion-item": { of: "accordion", states: ["expanded"] },
  "accordion-trigger": { of: "accordion", states: ["expanded"] },
  "accordion-content": { of: "accordion" },

  "action-toast": { of: "action-toast", values: { tone: ["warning", "info", "danger"] }, states: ["closing"], direct: ["closing"] },
  "action-toast-backdrop": { of: "action-toast", states: ["closing"], direct: ["closing"] },
  "action-toast-close": { of: "action-toast" },

  alert: { of: "alert", values: { color: ["neutral", "success", "warning", "error", "info"] }, open: "color" },
  "alert-icon": { of: "alert" },
  "alert-title": { of: "alert" },
  "alert-body": { of: "alert" },
  "alert-actions": { of: "alert" },
  "alert-close": { of: "alert" },

  "app-shell": { of: "app-shell" },
  "app-shell-header": { of: "app-shell" },
  "app-shell-sidebar": { of: "app-shell" },
  "app-shell-main": { of: "app-shell" },
  "app-shell-footer": { of: "app-shell" },
  "app-shell-navigation": { of: "app-shell", states: ["closing"], direct: ["closing"] },
  "app-shell-backdrop": { of: "app-shell", states: ["closing"], direct: ["closing"] },

  autocomplete: { of: "autocomplete", values: { size: SIZES }, states: ["invalid", "disabled"] },
  "suggestion-panel": { of: "autocomplete", values: { side: SIDES } },
  "suggestion-option": { of: "autocomplete", states: ["active", "disabled"] },

  avatar: { of: "avatar", values: { size: SIZES, shape: ["circle", "square"] } },
  "avatar-group": { of: "avatar" },
  "avatar-count": { of: "avatar", values: { size: SIZES } },

  badge: {
    of: "badge",
    values: {
      variant: ["fill", "weak"],
      color: ["primary", "secondary", "success", "error", "warning", "info", "neutral"],
      size: ["xsmall", "small", "medium", "large"],
    },
    open: "color",
  },

  "bottom-sheet": { of: "bottom-sheet", states: ["closing"], direct: ["closing"] },
  "bottom-sheet-backdrop": { of: "bottom-sheet", states: ["closing"], direct: ["closing"] },
  "bottom-sheet-handle": { of: "bottom-sheet" },
  "bottom-sheet-header": { of: "bottom-sheet" },
  "bottom-sheet-title": { of: "bottom-sheet" },
  "bottom-sheet-close": { of: "bottom-sheet" },
  "bottom-sheet-body": { of: "bottom-sheet" },
  "bottom-sheet-footer": { of: "bottom-sheet" },

  breadcrumbs: { of: "breadcrumbs" },
  "breadcrumbs-item": { of: "breadcrumbs", states: ["current"] },

  button: { of: "button", values: { variant: BUTTON_VARIANTS, appearance: APPEARANCES, size: SIZES }, states: ["pending"], open: "variant" },
  "button-group": { of: "button-group", values: { orientation: ORIENTATIONS }, states: ["attached"] },

  card: {
    of: "card",
    values: { variant: ["outlined", "elevated", "filled"], padding: ["none", "small", "medium", "large"] },
    states: ["interactive", "selected"],
    open: "variant",
  },
  "card-media": { of: "card" },
  "card-header": { of: "card" },
  "card-title": { of: "card", values: { padding: ["none", "small", "medium", "large"] }, states: ["top"] },
  "card-description": { of: "card" },
  "card-body": { of: "card" },
  "card-footer": { of: "card" },

  carousel: { of: "carousel" },
  "carousel-slide": { of: "carousel" },
  "carousel-indicator": { of: "carousel", states: ["current"] },

  chart: { of: "chart", values: { type: ["bar", "line", "pie"] } },
  "chart-marks": { of: "chart", values: { type: ["bar", "line", "pie"] } },
  "chart-legend": { of: "chart" },
  "chart-swatch": { of: "chart", values: { color: CHART_COLORS, shape: ["square", "line"] } },
  "chart-axis": { of: "chart" },
  "chart-grid": { of: "chart", states: ["zero"] },
  "chart-cursor": { of: "chart", values: { shape: ["band", "line"] } },
  "chart-tooltip": { of: "chart" },
  "chart-bar": { of: "chart", values: { color: CHART_COLORS, orientation: ORIENTATIONS } },
  "chart-value": { of: "chart" },
  "chart-lines": { of: "chart" },
  "chart-line": { of: "chart", values: { color: CHART_COLORS } },
  "chart-area": { of: "chart", values: { color: CHART_COLORS } },
  "chart-point": { of: "chart", values: { color: CHART_COLORS }, states: ["active"] },
  "chart-slice": { of: "chart", values: { color: CHART_COLORS }, states: ["active"] },
  "chart-center": { of: "chart" },

  "chat-composer": { of: "chat", states: ["disabled"] },
  "chat-message": { of: "chat", values: { side: ["sent", "received", "system"] }, states: ["new"] },
  "chat-bubble": { of: "chat", values: { side: ["sent", "received"] }, states: ["plain"] },
  "chat-message-list": { of: "chat" },
  "chat-typing": { of: "chat" },
  "chat-scroll-button": { of: "chat" },

  checkbox: { of: "checkbox", values: { variant: ["circle", "line", "lineTransparent"], color: ["primary", "secondary", "neutral"] }, control: "sibling" },
  "checkbox-label": { of: "checkbox" },
  "checkbox-group": { of: "checkbox-group", values: { orientation: ORIENTATIONS } },
  "checkbox-group-label": { of: "checkbox-group" },
  "checkbox-group-box": { of: "checkbox-group", states: ["indeterminate", "invalid"], control: "sibling" },

  chip: {
    of: "chip",
    values: { color: STATUS_COLORS, size: ["mini", "small", "medium"] },
    states: ["selectable", "selected", "disabled", "new"],
    direct: ["new"],
  },
  "chip-remove": { of: "chip" },

  collapsible: { of: "collapsible", states: ["expanded"] },
  "collapsible-content": { of: "collapsible" },

  "coach-mark": { of: "coach-mark", values: { side: SIDES } },
  "coach-mark-ring": { of: "coach-mark", states: ["closing"], direct: ["closing"] },
  "coach-mark-arrow": { of: "coach-mark", states: ["closing"], direct: ["closing"] },
  "coach-mark-title": { of: "coach-mark" },
  "coach-mark-body": { of: "coach-mark" },
  "coach-mark-step": { of: "coach-mark" },
  "coach-mark-actions": { of: "coach-mark" },

  "code-block": { of: "code-block" },
  "code-block-title": { of: "code-block" },
  "code-block-line": { of: "code-block", states: ["highlighted"] },
  "code-diff": { of: "code-diff" },
  "code-diff-header": { of: "code-diff" },
  "code-diff-lines": { of: "code-diff" },

  "command-palette": { of: "command-palette", states: ["closing"], direct: ["closing"] },
  "command-palette-backdrop": { of: "command-palette", states: ["closing"], direct: ["closing"] },
  "command-palette-input": { of: "command-palette" },
  "command-palette-label": { of: "command-palette" },
  "command-palette-item": { of: "command-palette", states: ["active", "disabled"] },

  "copyable-text": { of: "copyable-text", states: ["copied"] },

  "date-input": { of: "date-input", values: { size: ["mini", "small"] }, states: ["invalid", "disabled"] },
  "date-input-label": { of: "date-input" },
  "picker-panel": { of: "date-picker", values: { side: SIDES }, states: ["closing"], direct: ["closing"] },
  "picker-navigation": { of: "date-picker" },
  "picker-grid": { of: "date-picker", values: { turn: ["next", "previous"] }, states: ["picked"], direct: ["turn"] },
  "picker-row": { of: "date-picker" },
  "picker-day": { of: "date-picker", states: ["selected", "start", "end", "outside", "between", "current", "disabled"] },
  "picker-day-band": { of: "date-picker", states: ["start", "end"] },
  "picker-day-marker": { of: "date-picker", states: ["selected"] },
  "picker-month": { of: "date-picker", states: ["selected", "start", "end", "current", "between", "disabled"] },
  "picker-month-band": { of: "date-picker", states: ["start", "end"] },
  "picker-month-marker": { of: "date-picker", states: ["selected", "current"] },

  "description-list": { of: "description-list", values: { orientation: ORIENTATIONS }, states: ["divided"] },
  "description-list-term": { of: "description-list" },
  "description-list-value": { of: "description-list" },

  divider: { of: "divider", values: { orientation: ORIENTATIONS } },

  drawer: { of: "drawer", states: ["closing"], direct: ["closing"] },
  "drawer-backdrop": { of: "drawer", states: ["closing"], direct: ["closing"] },
  "drawer-header": { of: "drawer" },
  "drawer-title": { of: "drawer" },
  "drawer-close": { of: "drawer" },
  "drawer-body": { of: "drawer" },
  "drawer-footer": { of: "drawer" },

  "editable-text": { of: "editable-text", states: ["empty"] },

  "empty-state": { of: "empty-state", values: { size: ["small", "medium"] } },
  "empty-state-icon": { of: "empty-state" },
  "empty-state-title": { of: "empty-state" },
  "empty-state-description": { of: "empty-state" },

  "error-boundary": { of: "error-boundary" },
  "error-boundary-button": { of: "error-boundary" },

  field: { of: "field" },
  "field-label": { of: "field" },
  "field-message": { of: "field" },

  "file-input": { of: "file-input", states: ["dragging", "invalid", "disabled"] },
  "file-input-item": { of: "file-input", states: ["new"], direct: ["new"] },

  grid: { of: "grid", values: { gap: GAPS } },

  "icon-button": {
    of: "icon-button",
    values: { variant: BUTTON_VARIANTS, appearance: APPEARANCES, size: SIZES, shape: ["square", "circle"] },
    states: ["loading"],
    open: "variant",
  },

  "info-tooltip": { of: "info-tooltip" },
  "info-tooltip-content": { of: "info-tooltip" },

  input: { of: "input", values: { variant: FIELD_VARIANTS, size: SIZES }, states: ["invalid", "disabled", "floating"] },
  "input-label": { of: "input" },
  "input-help": { of: "input" },
  "input-step-button": { of: "input", values: { direction: ["up", "down"] } },

  kbd: { of: "kbd", values: { size: ["mini", "small"] } },
  "kbd-key": { of: "kbd" },

  "level-meter": { of: "level-meter" },
  "level-meter-segment": { of: "level-meter", values: { tone: ["normal", "warning", "danger"] }, states: ["lit"] },

  lightbox: { of: "lightbox" },
  "lightbox-backdrop": { of: "lightbox" },
  "lightbox-control": { of: "lightbox" },
  "lightbox-caption": { of: "lightbox" },

  list: { of: "list", values: { size: ["small", "medium"] }, states: ["divided"] },
  "list-item": { of: "list", values: { size: ["small", "medium"] }, states: ["interactive", "selected", "disabled"] },

  "loading-overlay": { of: "loading-overlay" },
  "loading-overlay-indicator": { of: "loading-overlay" },

  "loading-spinner": { of: "loading-spinner" },
  spinner: { of: "loading-spinner", values: { size: ["small", "medium", "large"] } },

  menu: { of: "menu", values: { side: SIDES }, states: ["closing", "gliding"], direct: ["closing", "gliding"] },
  "menu-item": { of: "menu", states: ["danger", "checked", "disabled"] },
  "menu-label": { of: "menu" },
  "menu-separator": { of: "menu" },

  modal: { of: "modal", states: ["closing"], direct: ["closing"] },
  "modal-backdrop": { of: "modal", states: ["closing"], direct: ["closing"] },
  "modal-header": { of: "modal" },
  "modal-title": { of: "modal" },
  "modal-close": { of: "modal" },
  "modal-body": { of: "modal" },
  "modal-footer": { of: "modal" },
  "modal-sub-view": { of: "modal", values: { variant: ["full", "drawer"] }, states: ["closing"], direct: ["closing"] },
  "modal-sub-view-header": { of: "modal" },
  "modal-sub-view-backdrop": { of: "modal", states: ["closing"], direct: ["closing"] },

  "number-input": { of: "number-input", values: { size: SIZES }, states: ["invalid", "disabled"] },
  "number-input-button": { of: "number-input" },

  "page-title": { of: "page-title" },
  "page-title-subtitle": { of: "page-title" },

  popover: { of: "popover", values: { side: SIDES }, states: ["closing"], direct: ["closing"] },

  progress: { of: "progress", values: { size: ["small", "medium"] }, states: ["indeterminate"] },
  "progress-bar": { of: "progress" },

  "radio-group": { of: "radio" },
  radio: { of: "radio", control: "sibling" },
  "radio-indicator": { of: "radio", control: "inside" },
  "radio-dot": { of: "radio", control: "inside" },

  "range-slider": { of: "range-slider", states: ["disabled", "dragging"] },
  rating: { of: "rating", values: { size: ["small", "medium", "large"] }, states: ["readonly", "disabled"] },
  "rating-star": { of: "rating" },
  "rating-star-fill": { of: "rating" },

  "search-box": { of: "search-box" },
  "search-box-chip": { of: "search-box" },
  "search-box-field": { of: "search-box", states: ["active"] },
  "search-box-panel": { of: "search-box", values: { side: SIDES } },
  "search-box-option": { of: "search-box", states: ["selected"] },

  "segmented-code-input": { of: "segmented-code-input", values: { variant: ["box", "line"] } },
  "segmented-code-input-cell": {
    of: "segmented-code-input",
    values: { variant: ["box", "line"] },
    states: ["active", "invalid", "disabled"],
  },

  "segmented-control": { of: "segmented-control", states: ["gliding"], direct: ["gliding"] },
  "segmented-control-indicator": { of: "segmented-control" },
  "segmented-control-option": { of: "segmented-control", control: "sibling" },

  select: {
    of: "select",
    values: { variant: FIELD_VARIANTS, size: SIZES },
    states: ["multiple", "open", "invalid", "disabled", "floating"],
  },
  "select-label": { of: "select" },
  "select-help": { of: "select" },
  "select-panel": { of: "select", values: { side: SIDES }, states: ["closing"], direct: ["closing"] },
  "select-list": { of: "select", states: ["gliding"], direct: ["gliding"] },
  "select-option": { of: "select", states: ["active", "selected", "disabled"] },

  "side-nav": { of: "side-nav" },
  "side-nav-label": { of: "side-nav" },
  "side-nav-item": { of: "side-nav", states: ["current", "expanded", "disabled"] },

  skeleton: { of: "skeleton" },

  slider: { of: "slider" },
  "slider-tooltip": { of: "slider" },

  "speed-dial": { of: "speed-dial" },
  "speed-dial-trigger": { of: "speed-dial", states: ["open"] },
  "speed-dial-action": { of: "speed-dial" },
  "speed-dial-label": { of: "speed-dial" },

  splash: {
    of: "theme-scope",
    values: { of: ["menu", "select-panel", "popover", "modal", "drawer", "bottom-sheet", "toast"], side: SIDES, type: TOAST_TYPES },
    direct: ["side", "type"],
  },

  "split-pane": { of: "split-pane", values: { orientation: ORIENTATIONS } },
  "split-pane-panel": { of: "split-pane" },
  "split-pane-main": { of: "split-pane" },
  "split-pane-handle": { of: "split-pane", values: { orientation: ORIENTATIONS }, states: ["dragging"] },

  stack: { of: "stack", values: { direction: ["row", "column", "responsive"], gap: GAPS } },

  stat: { of: "stat", values: { size: ["small", "medium", "large"] } },
  "stat-label": { of: "stat" },
  "stat-value": { of: "stat" },
  "stat-change": { of: "stat", values: { color: STATUS_COLORS } },

  "status-dot": { of: "status-dot", values: { color: STATUS_COLORS, size: ["mini", "small", "medium"] } },
  "status-dot-mark": { of: "status-dot", values: { color: STATUS_COLORS } },

  "status-text": { of: "status-text", values: { color: STATUS_TEXT_COLORS, size: ["mini", "small"] } },
  "status-text-icon": { of: "status-text", values: { color: STATUS_TEXT_COLORS } },
  "status-text-message": { of: "status-text", values: { color: STATUS_TEXT_COLORS } },

  stepper: { of: "stepper", values: { orientation: ORIENTATIONS } },
  "stepper-step": { of: "stepper", values: { orientation: ORIENTATIONS, status: STEP_STATUSES } },
  "stepper-marker": { of: "stepper", values: { status: STEP_STATUSES } },
  "stepper-connector": { of: "stepper", values: { orientation: ORIENTATIONS, status: STEP_STATUSES } },

  switch: { of: "switch", values: { size: ["small", "medium"] }, control: "sibling" },
  "switch-thumb": { of: "switch", values: { size: ["small", "medium"] }, control: "sibling" },

  table: { of: "table", values: { variant: ["default", "bordered", "striped"], size: ["small", "medium", "large"] } },
  "table-header": { of: "table" },
  "table-header-cell": { of: "table" },
  "table-row": { of: "table", states: ["selected", "interactive", "empty"] },
  "table-cell": { of: "table" },
  "table-footer": { of: "table" },
  "table-column-settings": { of: "table" },
  pagination: { of: "table" },
  "pagination-button": { of: "table", states: ["current"] },

  "table-checkbox": { of: "table-checkbox", states: ["indeterminate"], control: "sibling" },

  "table-page-layout": { of: "table-page-layout" },
  "table-page-layout-header": { of: "table-page-layout" },
  "table-page-layout-card": { of: "table-page-layout" },

  tabs: { of: "tabs" },
  "tabs-list": { of: "tabs", states: ["gliding"], direct: ["gliding"] },
  "tabs-tab": { of: "tabs", states: ["selected"] },
  "tabs-panel": { of: "tabs" },

  "tag-input": { of: "tag-input", values: { size: SIZES }, states: ["invalid", "disabled"] },

  text: {
    of: "text",
    values: { size: SIZES, color: TEXT_COLORS, weight: ["regular", "medium", "semibold", "bold"] },
  },
  heading: {
    of: "text",
    values: { size: [...SIZES, "xlarge"], color: TEXT_COLORS, level: ["1", "2", "3", "4", "5", "6"] },
  },

  textarea: { of: "textarea", values: { size: SIZES }, states: ["invalid", "disabled"] },
  "textarea-label": { of: "textarea" },
  "textarea-help": { of: "textarea" },

  "theme-scope": { of: "theme-scope" },

  "time-input": { of: "time-picker", values: { size: ["small", "medium"] }, states: ["invalid", "disabled"] },

  timeline: { of: "timeline" },
  "timeline-item": { of: "timeline" },
  "timeline-marker": { of: "timeline", values: { color: STATUS_COLORS }, states: ["icon"] },

  toast: { of: "toast", values: { type: TOAST_TYPES }, states: ["closing"] },
  "toast-icon": { of: "toast", values: { type: TOAST_TYPES } },
  "toast-message": { of: "toast", values: { type: TOAST_TYPES } },
  "toast-close": { of: "toast" },

  "toggle-button": { of: "toggle-button", values: { size: SIZES }, states: ["pressed"] },

  toolbar: { of: "toolbar" },
  "toolbar-title": { of: "toolbar" },
  "toolbar-summary": { of: "toolbar" },
  "toolbar-summary-item": {
    of: "toolbar",
    values: { variant: ["neutral", "info", "success", "warning", "error"] },
  },
  "toolbar-menu-item": { of: "toolbar" },

  tooltip: { of: "tooltip", values: { side: SIDES }, states: ["closing"], direct: ["closing"] },

  "transfer-list": { of: "transfer-list" },
  "transfer-list-pane": { of: "transfer-list" },

  "tree-view": { of: "tree-view" },
  "tree-view-item": { of: "tree-view", states: ["selected", "expanded", "disabled"] },

  "truncated-text": { of: "truncated-text" },

  "typing-dots": { of: "typing-dots" },
} as const satisfies Record<string, SlotDefinition>;

export type SlotName = keyof typeof SLOTS;

type Values<N extends SlotName> = (typeof SLOTS)[N] extends { values: infer V } ? V : unknown;
type States<N extends SlotName> = (typeof SLOTS)[N] extends { states: readonly (infer S)[] } ? S & string : never;

/** 테마가 새 값을 더할 수 있는 자리. */
export type OpenSlotName = { [N in SlotName]: (typeof SLOTS)[N] extends { open: string } ? N : never }[SlotName];
type OpenAttribute<N extends SlotName> = (typeof SLOTS)[N] extends { open: infer P extends string } ? P : never;

type ValueAttributes<N extends SlotName> = {
  [P in keyof Values<N>]: Values<N>[P] extends readonly (infer V)[] ? V | (P extends OpenAttribute<N> ? CustomVariant<N> : never) : never;
};

type Direct<N extends SlotName> = (typeof SLOTS)[N] extends { direct: readonly (infer D)[] } ? D & string : never;

/** 이름표에 함께 넘겨야 하는 속성과 상태. 하나라도 빠지면 타입 오류다. */
export type SlotAttributes<N extends SlotName> = Omit<ValueAttributes<N> & Record<States<N>, boolean | undefined>, Direct<N>>;

type ValueSelector<N extends SlotName> = {
  [P in keyof Values<N> & string]: ValueAttributes<N>[P] extends infer V extends string ? `${P}:${V}` : never;
}[keyof Values<N> & string];

/** `"variant:primary"`, `"selected"`처럼 자리 하나를 고르는 말. */
export type SlotSelector<N extends SlotName> = ValueSelector<N> | States<N>;
