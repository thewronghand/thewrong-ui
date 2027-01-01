import type { StyleRule, ThemeInput } from "@/theme";

import { FAINT, GROUND, HOLLOW_BADGES, INK, ui } from "./parts";

/** 움직이지 않는 모양. 2px 선과 두 색뿐이고, 고른 것과 가장 중요한 칸은 잉크로 채운다. */

const line = (width = "2px"): StyleRule => ({ borderWidth: width, borderStyle: "solid", borderColor: INK });
const FILLED: StyleRule = { backgroundColor: INK, color: GROUND };
/** 짚은 줄. 안의 두 색을 바꾸지 않으므로(ink.ts의 FACES가 아니다) 글과 아이콘의 토큰만 바탕색으로 한다. */
const POINTED: StyleRule = Object.assign({}, FILLED, ...["fg-default", "fg-muted", "fg-subtle", "icon-primary", "icon-secondary", "icon-tertiary", "error-fg"].map((name) => ({ [`--color-${name}`]: GROUND })));
const WIDE: StyleRule = { fontFamily: "var(--font-display)", fontWeight: "900", letterSpacing: "-0.01em" };
const FIRM: StyleRule = { fontFamily: "var(--font-control)", fontWeight: "700" };
/** 끈 것은 점선이다. */
const OFF: StyleRule = { border: `2px dashed ${FAINT}`, backgroundColor: "transparent", color: FAINT };
const HOLLOW: StyleRule = { ...line(), backgroundColor: GROUND, color: INK };
const PANEL = { base: { ...line(), backgroundColor: GROUND } } as const;
const FIELD: StyleRule = { ...line(), backgroundColor: GROUND, boxShadow: "none" };
const FIELD_OFF: StyleRule = { border: `2px dashed ${FAINT}`, backgroundColor: "transparent" };
const field = { base: FIELD, disabled: FIELD_OFF } as const;
const boxed = { "variant:box": FIELD, "variant:big": FIELD, "variant:hero": FIELD, "variant:box disabled": FIELD_OFF, "variant:big disabled": FIELD_OFF, "variant:hero disabled": FIELD_OFF } as const;
const BOX: StyleRule = { ...line(), backgroundColor: GROUND, color: GROUND, ":checked": { backgroundColor: INK }, ":disabled": { border: `2px dashed ${FAINT}` } };
const check = { base: BOX } as const;
const BUTTON = {
  base: { ...FIRM, letterSpacing: "-0.005em" },
  "appearance:filled": { ...line(), ":disabled": OFF },
  "appearance:outlined": { ...HOLLOW, ":disabled": OFF },
} as const;
/** 큰 판. */
const SHEET: StyleRule = { ...line("3px"), overflow: "hidden" };

export const STYLES: ThemeInput["components"] = {
  heading: { base: WIDE },
  button: { ...BUTTON, "appearance:filled pending": OFF, "appearance:outlined pending": OFF },
  "icon-button": BUTTON,
  chip: { base: { ...HOLLOW, ...FIRM }, selected: FILLED, disabled: OFF },
  "toggle-button": { base: { ...HOLLOW, ...FIRM, ":disabled": OFF }, pressed: FILLED },
  card: { base: { ...line(), backgroundColor: GROUND, boxShadow: "none" }, "variant:elevated": { boxShadow: `inset 0 0 0 3px ${GROUND}, inset 0 0 0 5px ${INK}` }, "variant:filled": FILLED },
  "card-title": { base: WIDE },
  "stat-value": { base: { ...WIDE, letterSpacing: "-0.02em" } },
  input: boxed,
  select: boxed,
  textarea: field,
  autocomplete: field,
  "tag-input": field,
  "date-input": field,
  "time-input": field,
  "chat-composer": field,
  "search-box-field": { base: FIELD },
  "number-input": field,
  "file-input": { base: { border: `2px dashed ${INK}`, backgroundColor: GROUND }, disabled: { borderColor: FAINT } },
  "segmented-code-input-cell": { "variant:box": { ...FIELD, ...WIDE }, "variant:box active": FILLED },
  checkbox: check,
  "checkbox-group-box": { ...check, indeterminate: { backgroundColor: INK } },
  "table-checkbox": { ...check, indeterminate: { backgroundColor: INK } },
  radio: { base: { borderWidth: "0", paddingInline: "0", backgroundColor: "transparent" } },
  "radio-indicator": { base: { ...line(), width: "20px", height: "20px", backgroundColor: GROUND } },
  "editable-text": { empty: { textDecoration: `underline dotted 2px ${INK}`, textUnderlineOffset: "4px", ":disabled": { textDecoration: "none" } } },
  "code-block-line": { highlighted: { backgroundColor: "var(--color-bg-muted)", boxShadow: `inset 5px 0 0 ${INK}` } },
  "radio-dot": { base: { width: "10px", height: "10px", backgroundColor: INK } },
  switch: { base: { ...line(), backgroundColor: GROUND, ":checked": { backgroundColor: INK } } },
  "switch-thumb": { base: { backgroundColor: INK, boxShadow: "none", ":checked": { backgroundColor: GROUND } } },
  "segmented-control": { base: { ...line(), backgroundColor: GROUND, boxShadow: "none", gap: "0" } },
  "segmented-control-option": { base: { ...FIRM, color: INK, ":checked": { color: GROUND, fontWeight: "700" } } },
  "segmented-control-indicator": { base: { backgroundColor: INK, boxShadow: "none" } },
  "tabs-list": { base: { borderBottomWidth: "2px", borderBottomColor: INK } },
  "tabs-tab": { base: { ...WIDE, fontWeight: "700", color: INK, borderColor: "transparent", padding: "10px 16px" }, selected: { ...FILLED, borderColor: "transparent" } },
  menu: PANEL,
  "select-panel": PANEL,
  popover: PANEL,
  "picker-panel": PANEL,
  "suggestion-panel": PANEL,
  "search-box-panel": PANEL,
  "chart-tooltip": PANEL,
  "select-option": { active: POINTED },
  "suggestion-option": { active: POINTED },
  "command-palette-item": { active: POINTED },
  "search-box-option": { selected: POINTED },
  "list-item": { selected: FILLED },
  "tree-view-item": { selected: POINTED },
  "side-nav-item": { current: POINTED },
  modal: { base: SHEET },
  "command-palette": { base: line("3px") },
  "modal-header": { base: { ...FILLED, borderColor: INK } },
  "modal-title": { base: WIDE },
  "drawer-header": { base: { ...FILLED, borderColor: INK } },
  "drawer-title": { base: WIDE },
  drawer: { base: { borderLeft: `3px solid ${INK}` } },
  "bottom-sheet": { base: { ...line("3px"), borderBottomWidth: "0" } },
  "bottom-sheet-title": { base: WIDE },
  toast: { base: { fontWeight: "700", border: "3px solid var(--akira-b)", boxShadow: "none" } },
  "action-toast": { base: { border: "3px solid var(--akira-b)", boxShadow: "none" } },
  tooltip: { base: FIRM },
  "table-header-cell": { base: { ...FILLED, ...FIRM } },
  "table-row": { selected: FILLED },
  "transfer-list-pane": { base: line() },
  "pagination-button": { base: { color: INK }, current: FILLED },
  progress: { base: { ...line(), height: "18px", backgroundColor: GROUND }, "size:small": { height: "12px" } },
  "level-meter-segment": { base: { boxShadow: `inset 0 0 0 1.5px ${INK}`, backgroundColor: GROUND }, lit: { backgroundColor: INK } },
  badge: { base: { ...line("1.5px"), ...FIRM }, "variant:fill": FILLED, "variant:weak": { backgroundColor: GROUND, color: INK }, ...Object.fromEntries(HOLLOW_BADGES.map((color) => [`color:${color}`, { backgroundColor: GROUND, color: INK }])) },
  alert: { base: { ...line(), backgroundColor: GROUND, color: INK, paddingInlineStart: "34px", position: "relative", overflow: "hidden" } },
  "alert-title": { base: { ...WIDE, fontWeight: "700" } },
  avatar: { base: { ...FILLED, ...FIRM } },
  "stepper-marker": { base: { ...HOLLOW, ...WIDE }, "status:completed": FILLED, "status:current": { ...FILLED, boxShadow: `0 0 0 3px ${GROUND}, 0 0 0 5px ${INK}` } },
  accordion: { base: { borderTop: `2px solid ${INK}`, borderBottom: `2px solid ${INK}` } },
  "accordion-trigger": { base: FIRM },
  "chat-bubble": { base: HOLLOW, "side:sent": FILLED, plain: { borderWidth: "0", backgroundColor: "transparent" } },
  skeleton: { base: { backgroundColor: "var(--color-bg-muted)" } },
  "kbd-key": { base: { ...line("1.5px"), backgroundColor: GROUND, color: INK } },
  "picker-navigation": { base: HOLLOW },
  "speed-dial-trigger": { base: line() },
  "speed-dial-action": { base: HOLLOW },
};

const BUTTONS = ui("button", "icon-button");
/** 끈 버튼. 링크로 그리면 `aria-disabled`만 있다. */
const STOPPED = ':is(:disabled, [aria-disabled="true"])';
const TEXT_FIELDS = `:is(${ui("input", "select")}:is([data-variant="box"], [data-variant="big"], [data-variant="hero"]), ${ui("search-box-field", "autocomplete", "date-input", "time-input")})`;
export const FLOATING = "[data-ui][data-floating-label][data-floated]";
const INSET = "8px";
/**
 * 모서리. 누르거나 적는 빈 틀만 알약이고, 넓은 면과 잉크로 채운 것과 읽기만 하는 것은 네모다(`radius: "none"`). 라디오, 상태 점, 아바타, 단계 표식은 원래 동그라미다.
 * Archivo는 폭이 바뀌는 글꼴이라 넓은 쪽을 쓴다.
 */
export const SHAPE = `
:theme:where(:root, [data-theme]) { font-stretch: 125%; }
/* 날짜와 시각은 칸의 폭을 자리 수에 맞춰 잡는 일이 많아 보통 폭으로 적는다. 넓게 적으면 초의 끝자리가 잘린다. */
${ui("date-input", "time-input")}:theme { font-stretch: 100%; }
:is(${BUTTONS}:is([data-appearance="outlined"], [data-variant="secondary"], [data-variant="tertiary"], ${STOPPED}), ${ui("toggle-button")}:not([data-pressed])):not(${ui("button-group")} *):theme,
${ui("chip")}:not([data-selected]):theme, ${ui("picker-navigation", "speed-dial-action", "number-input")}:theme, ${TEXT_FIELDS}:theme, ${ui("stepper-marker")}:theme { border-radius: 999px; }
${TEXT_FIELDS}:not(${FLOATING}, ${ui("search-box-field")}):theme { padding-inline-start: 18px; }
/* 컴포넌트는 고른 점을 반으로 줄인다. */
:checked ~ ${ui("radio")} ${ui("radio-dot")}:theme { scale: 1; }
/* 컴포넌트는 끈 위험 버튼에 \`error-border\`를 쓰는데, 여기서는 그것도 잉크라 켠 것처럼 진하다. 링크에 겹치는 투명도는 묽은 잉크를 더 묽게 한다. */
${BUTTONS}${STOPPED}:theme { color: ${FAINT}; opacity: 1; }
/* 링크로 그린 버튼은 \`:disabled\`가 없어 끈 모양을 따로 적는다. */
${BUTTONS}:is([data-appearance="filled"], [data-appearance="outlined"])${STOPPED}:theme { border: 2px dashed ${FAINT}; background: none; }
/* 버튼의 무게는 선의 굵기로 가른다. 꺼져도 굵기를 지켜 폭이 바뀌지 않는다. */
${BUTTONS}[data-appearance="outlined"][data-variant="primary"]:theme { border-width: 3px; }
${BUTTONS}[data-variant="tertiary"]:not([data-appearance="transparent"], [data-appearance="link"]):theme { border-width: 1px; }
/* 이름표가 테두리에 끼는 칸은 안쪽의 fieldset이 선을 그린다. 이름표가 둥근 모서리에 걸치지 않게 글과 함께 안으로 들인다. */
${FLOATING}:theme { border: 1px solid transparent; }
${FLOATING}:theme > fieldset { border: 2px solid ${INK}; }
${FLOATING}[data-disabled]:theme > fieldset { border: 2px dashed ${FAINT}; }
/* 끊는 자리는 본문 글꼴로 재는데 라벨은 더 넓은 컨트롤 글꼴이다. 같은 글꼴로 재야 선이 라벨에 닿지 않는다. */
${FLOATING}:theme > fieldset > legend { font-family: var(--font-control); margin-left: calc(${INSET} - var(--spacing-control-pad-mini)); }
${ui("select")}${FLOATING}:theme { padding-inline-start: ${INSET}; }
${ui("select")}${FLOATING}:theme > label { margin-left: ${INSET}; }
${["mini", "small", "medium", "large"].map((size) => `${ui("input")}${FLOATING}[data-size="${size}"]:theme { padding-inline-start: calc(var(--spacing-control-pad-${size}) + ${INSET}); }`).join("\n")}
${ui("icon-button")}[data-appearance="filled"]:is([data-variant="primary"], [data-variant="danger"]):not(${STOPPED}):theme,
${ui("speed-dial-trigger", "info-tooltip", "empty-state-icon", "timeline-marker", "switch", "switch-thumb", "progress", "progress-bar", "checkbox", "picker-day-marker", "picker-day-band")}:theme { border-radius: 0; }`;
