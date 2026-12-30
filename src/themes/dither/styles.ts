import type { StyleRule, ThemeInput } from "@/theme";

import { image, pair } from "./motion";

/**
 * 움직이지 않는 모양. 상태는 여기 적은 것과 컴포넌트의 색만으로 모두 구분된다.
 * 그림은 라이트와 다크를 짝으로 고르기만 하고, 크기와 자리는 `css`에서 정한다. 모르는 브라우저와 고대비에서는 그림의 변수가 없어 그리지 않는다.
 */

const SQUARE = { base: { borderRadius: "0" } };
/** 막 위에 뜨는 것과 짙은 도움말은 막이나 제 색이 바탕과 갈라 주므로 그림자를 두지 않는다. */
const FLAT = { base: { boxShadow: "none" } };
const SURFACE = "var(--color-bg-surface)";

/** 놓으면 퍼지는 물결과 손끝에 모이는 칸이 얼룩 위에 놓인다. */
const PRESS = ["wave", "blob"];
const PLAIN_FACE = { backgroundImage: pair(...PRESS, "hover") };
const STAINED = { backgroundImage: pair(...PRESS, "lift", "rest") };
/** 어두운 화면의 주 버튼은 면이 밝고 글자가 어두워, 뭉친 칸이 짙으면 글자가 묻힌다. */
const BRIGHT = { backgroundImage: [STAINED.backgroundImage[0], pair("wave", "blob-soft", "lift", "rest")[1]] as [string, string] };
/** 기다리는 동안에는 컴포넌트가 색을 흐리게 하지만, 놓자마자 기다리기 시작해도 물결은 끝까지 지나가게 그림을 남긴다. */
const button = <Waiting extends string>(waiting: Waiting) => {
  const face = <Selector extends string>(selector: Selector, rule: StyleRule) => ({ [selector]: rule, [`${selector} ${waiting}`]: { backgroundImage: rule.backgroundImage } }) as Record<Selector | `${Selector} ${Waiting}`, StyleRule>;
  return {
    ...face("appearance:filled", { ...PLAIN_FACE, fontWeight: "600" }),
    ...face("appearance:outlined", { ...PLAIN_FACE, fontWeight: "600" }),
    ...face("appearance:transparent", { ...PLAIN_FACE, fontWeight: "600" }),
    ...face("variant:primary appearance:filled", BRIGHT),
    ...face("variant:danger appearance:filled", STAINED),
    // 옅은 면이라 카드와 갈리게 라이트에서는 강조색을 조금 더 섞는다.
    "variant:secondary appearance:filled": { backgroundColor: ["color-mix(in oklab, var(--color-primary) 15%, #fff)", "var(--color-primary-subtle)"] as [string, string], color: ["color-mix(in oklab, var(--color-primary-fg) 88%, var(--color-fg-default))", "var(--color-primary-fg)"] as [string, string] },
  };
};

/** 짚은 줄에 까는 옅은 면. */
const GRAZE: StyleRule = { borderRadius: "0", backgroundImage: pair("graze") };
const row = { base: GRAZE };
/** 고른 줄은 컴포넌트가 칠한 색을 그대로 둔다. */
const PLAIN: StyleRule = { backgroundImage: "none" };

/** 초점이 오면 아래에 그어지는 줄(`--dither-line`)과 그 앞머리. */
const FIELD = { base: { borderRadius: "0", backgroundImage: pair("line", "spray") }, invalid: { backgroundImage: `${image("line")}, ${image("spray-error")}` } };
const PLAIN_FIELD = { base: FIELD.base };

export const STYLES: ThemeInput["components"] = {
  button: button("pending"),
  "icon-button": button("loading"),
// 고리는 이 색의 진하기 넷으로 그린다. 옅은 칸이 회색으로 바래지 않게 채도를 올린다.
  spinner: { base: { color: ["oklch(from var(--color-primary-indicator) l calc(c * 1.5) calc(h - 6))", "oklch(from var(--color-primary-indicator) calc(l * 1.15) calc(c * 1.3) calc(h - 10))"] } },
  progress: { base: { borderRadius: "0", backgroundColor: "var(--color-bg-muted)" } },
  "progress-bar": { base: { borderRadius: "0", backgroundColor: "var(--color-primary-indicator)", backgroundImage: pair("speck") } },

  checkbox: { base: { borderRadius: "0", backgroundImage: pair("speck") } },
  "checkbox-group-box": { base: { backgroundImage: pair("speck") } },
  "radio-indicator": { base: { width: "20px", height: "20px", borderRadius: "0", borderColor: "var(--color-icon-secondary)", ":checked": { borderColor: "var(--color-primary-indicator)" }, ":disabled": { borderColor: "var(--color-border-default)" } } },
  // 컴포넌트의 비활성 색은 네모의 바탕과 같아 켠 것이 꺼져 보인다.
  "radio-dot": { base: { borderRadius: "0", ":disabled": { backgroundColor: "var(--color-fg-disabled)" } } },
  // 켠 칩과 토글은 면이 옅으므로 테두리를 글자의 색으로 긋는다.
  "toggle-button": { pressed: { borderColor: "currentColor" } },
  chip: { selected: { borderColor: "currentColor" } },
  switch: { base: { borderRadius: "0", backgroundImage: pair("speck") } },
  "switch-thumb": SQUARE,
  "tabs-list": { base: { backgroundImage: pair("speck") } },
  "tabs-tab": row,
  "picker-day-marker": { base: GRAZE },
  "picker-month": SQUARE,
  "picker-month-marker": { base: GRAZE },
  "picker-navigation": row,

  "picker-panel": SQUARE,
  drawer: FLAT,
  "bottom-sheet": FLAT,
  "bottom-sheet-handle": { base: { width: "40px", height: "4px", borderRadius: "0" } },
  modal: FLAT,
  "modal-sub-view": FLAT,
  "app-shell-navigation": FLAT,
  "command-palette": FLAT,
  toast: { base: { width: "fit-content", maxWidth: "calc(100vw - 32px)", boxShadow: "none" } },
  "action-toast": FLAT,
  "info-tooltip": SQUARE,
  "info-tooltip-content": FLAT,

  "menu-item": { base: GRAZE, danger: { backgroundImage: image("graze-danger") } },
  "select-option": { base: GRAZE, selected: PLAIN },
  "suggestion-option": row,
  "command-palette-item": row,
  "search-box-option": row,
  "accordion-trigger": row,
  "list-item": { interactive: GRAZE },
  "side-nav-item": { base: GRAZE, current: { fontWeight: "600" } },
  "tree-view-item": row,
  "pagination-button": { base: { ...GRAZE, color: "var(--color-fg-muted)" }, current: { color: "var(--color-fg-default)" } },
  "number-input-button": row,
  "table-row": { interactive: { backgroundImage: pair("graze") } },
  "table-header-cell": { base: { fontWeight: "600" } },

  input: FIELD,
  textarea: FIELD,
  select: FIELD,
  autocomplete: FIELD,
  "number-input": FIELD,
  "tag-input": FIELD,
  "date-input": FIELD,
  "time-input": PLAIN_FIELD,
  "search-box-field": PLAIN_FIELD,
  "segmented-code-input-cell": PLAIN_FIELD,
  "chat-composer": PLAIN_FIELD,
  "file-input": { base: { borderRadius: "0", backgroundColor: SURFACE, backgroundImage: pair("hover"), ":hover": { backgroundColor: "var(--color-bg-faint)" } }, dragging: { backgroundColor: "var(--color-primary-subtle)", backgroundImage: pair("speck", "tint") } },

  // 외곽선도 무늬도 없이 면만 둔다.
  card: {
    base: { borderColor: "transparent", backgroundColor: SURFACE, boxShadow: "none" },
    interactive: { backgroundImage: pair("hover") },
    selected: { borderColor: "var(--color-primary-indicator)" },
  },
  avatar: SQUARE,
  "avatar-count": SQUARE,
  "stepper-marker": { base: { backgroundImage: pair("speck") } },
  "chat-bubble": { base: { borderRadius: "0" }, "side:sent": { backgroundImage: pair("rest") } },
  // 강조색의 옅은 면은 코드의 바탕과 거의 같다. 짙어진 만큼 줄 번호도 본문의 색으로 한다.
  "code-block-line": { highlighted: { backgroundColor: ["color-mix(in oklab, var(--color-primary) 18%, var(--color-bg-surface))", "color-mix(in oklab, var(--color-primary) 36%, var(--color-bg-surface))"], "--color-fg-subtle": "var(--color-fg-default)" } },
  "chat-typing": SQUARE,
  skeleton: SQUARE,
};
