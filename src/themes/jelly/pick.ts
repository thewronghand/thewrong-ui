import { ERROR, FG, GRAY, LINE, tint } from "./colors";
import { drops, edge, FADED, flecks, TINT, ui, type Drop, type Fleck } from "./drops";
import { eased, FLY, GLIDE, PRESS, SPRING } from "./motion";

/** 누르고 고르는 것: 버튼, 체크박스, 라디오, 칩, 토글 버튼, 별점, 세그먼트, 탭, 스위치. */

const ON = ":not(:disabled, [aria-disabled='true'], [data-pending], [data-loading])";

const BUTTON = `${ui("button", "icon-button")}:not([data-appearance="link"])`;
/** 놓을 때 방울이 튀는 버튼. 아이콘 버튼은 작아서 테두리만 있거나 투명해도 튄다. Carousel은 지금 점에서만 튀므로 넘기는 버튼을 뺀다. */
const BURSTING = `:is([data-ui="button"][data-appearance="filled"], [data-ui="icon-button"]:not([data-appearance="link"], [data-ui="carousel"] > div > *))`;
/** 왼쪽에서 13%, 오른쪽에서 15%인 점에서 잰다. */
const BUTTON_DROPS: Record<"left" | "right", Fleck[]> = {
  left: [
    [0, edge(-1, 2), -9, -13, 3.1],
    [24, edge(-1, 2), 2, -13, 3.6, true],
    [-7, edge(-1, 10), -20, -19, 2.8, true],
    [-3, edge(1, -2), -11, 15, 2.2, true],
    [16, edge(1, -2), -4, 12, 3.6, true],
  ],
  right: [
    [-8, edge(-1, 2), 7, -18, 4.2],
    [8, edge(-1, 2), 17, -10, 2.5],
    [-22, edge(-1, 2), -2, -22, 2.4, true],
    [9, edge(1, -10), 21, 20, 3.2, true],
    [-22, edge(1, -2), 5, 20, 2.4, true],
    [4, edge(1, -2), 10, 16, 3.8, true],
  ],
};

/** 고르면 `--jelly-pop`이 0에서 1로 한 번 흐르고, 출렁임과 방울을 모두 여기서 계산한다. 끄면 곧바로 0이 되어 아무것도 재생되지 않는다. */
const BOX = ui("checkbox", "checkbox-group-box", "table-checkbox");
const MIXED = `${ui("checkbox-group-box", "table-checkbox")}[data-indeterminate]`;
const CHIP = `[data-ui="chip"][data-selectable]:not([data-disabled])`;
const TOGGLE = `[data-ui="toggle-button"]:enabled`;
const STAR = `[data-ui="rating-star"]`;
/** 특이도를 없애, 아래에서 저마다 다르게 적은 것이 이긴다. */
const PICKS = `:where(${BOX}, [data-ui="radio"], ${CHIP}, ${TOGGLE}, ${STAR})`;
const PICKED = `:where(:checked ~ :is(${BOX}, [data-ui="radio"]), ${MIXED}, ${CHIP}[data-selected], ${TOGGLE}[data-pressed], label:is(:has(:checked), :has(~ label :checked)) > ${STAR})`;
const PRESSED = `:where(:enabled:active ~ :is(${BOX}, [data-ui="radio"]), label:active :enabled ~ :is(${BOX}, [data-ui="radio"]), ${CHIP}:active, ${TOGGLE}:active)`;
const FILLED_BOX = `:is([data-ui="checkbox"]:not([data-variant="lineTransparent"]), ${ui("checkbox-group-box", "table-checkbox")})`;

/** 가운데에서 잰다. */
const BOX_DROPS: Fleck[] = [
  [5, -6, 9, -15, 3],
  [8, 0, 15, -6, 1.9],
  [-5, -6, -8, -13, 2.3],
  [0, 7, 2, 15, 2.6, true],
  [-8, 2, -15, 5, 1.9, true],
  [7, 6, 12, 11, 2.1, true],
];
const CHIP_DROPS: Record<"left" | "right", Fleck[]> = {
  left: [
    [-4, edge(-1, 3), -7, -13, 2.6, true],
    [4, edge(1, -3), -4, 13, 2.3, true],
  ],
  right: [
    [-4, edge(-1, 3), 7, -15, 3],
    [4, edge(-1, 5), 13, -7, 1.9],
    [-8, edge(1, -3), 6, 14, 2.7, true],
  ],
};
const STAR_DROPS: Fleck[] = [
  [7, -7, 11, -14, 3],
  [10, 1, 16, -3, 1.9],
  [-8, -6, -11, -13, 2.4],
  [-10, 2, -15, 4, 2, true],
  [5, 9, 8, 14, 2.4, true],
];
/** 점이 바닥에 닿는 순간 튄다. x는 점의 가운데에서 잰다. */
const RADIO_DROPS: Fleck[] = [
  [0, -7, 10, -10, 2.4],
  [0, -7, -9, -8, 1.6],
  [0, 6, 12, 7, 1.9, true],
  [0, -8, 1, -13, 1.7, true],
];
/** 도착한 쪽 끝에서 12px 안쪽에서 튄다. */
const ARRIVED = { travel: "var(--jelly-b)", x: "50% + (50% - 12px) * var(--glide-direction, 1)", direction: "var(--glide-direction, 1)" };
const TAB_DROPS: Fleck[] = [
  [0, 28, 9, -13, 2.5],
  [0, 28, 15, -5, 1.6],
  [0, 28, 4, -18, 1.8, true],
  [0, 28, 11, 8, 2, true],
];
const SEGMENT_DROPS: Fleck[] = [
  [0, "-2px - var(--jelly-out, 0px)", 8, -13, 2.7],
  [0, "0px - var(--jelly-out, 0px)", 15, -7, 1.7],
  [0, "-2px - var(--jelly-out, 0px)", 1, -16, 2, true],
  [0, "25px + var(--jelly-out, 0px)", 10, 12, 2.2, true],
];
/** 켜졌을 때의 손잡이 가장자리. 트랙의 끝에서 잰다. */
const SWITCH_DROPS: Drop[] = [
  [[1, -4], [0, 6], 11, -11, 2.9],
  [[1, -7], 0.5, 15, 3, 1.9],
  [[1, -4], [1, -6], 8, 14, 2.7, true],
  [[1, -10], [0, 6], 1, -15, 1.8, true],
  [[1, -9], [1, -6], 3, 12, 2, true],
];

const LISTS = ui("segmented-control", "tabs-list");
const OPTION = `[data-ui="segmented-control-option"]`;
const SWITCH = ui("switch", "switch-thumb");

/** 글을 담는 분홍 면. */
const SPEECHES = `:is([data-ui="chat-bubble"][data-side="sent"], ${ui("toast", "tooltip", "info-tooltip-content")})`;
/** 그 안에서도 제 바탕을 가진 카드와 알림에 든 것은 뺀다. */
const NOT_ON_CARD = `:not(${SPEECHES} ${ui("card", "alert")} *)`;
/** 분홍 면에 바로 놓인 투명한 버튼. */
const CLEAR_ON_PINK = `${SPEECHES} ${ui("button", "icon-button")}[data-appearance="transparent"]:not(:disabled, [aria-disabled="true"], [data-pending])${NOT_ON_CARD}`;

const LINK_ON_PINK = CLEAR_ON_PINK.replace("transparent", "link");

/** 움직이지 않아도 보이는 모양. */
export const PICK = `
${ui("button", "icon-button")}[data-variant="tertiary"]:theme { --jelly-tint: color-mix(in oklab, var(--color-fg-default) 20%, var(--color-bg-surface)); }
${ui("button", "icon-button")}[data-variant="danger"]:theme { --jelly-tint: color-mix(in oklab, var(--color-error) 55%, var(--color-bg-surface)); }
/* 채우지 않은 아이콘 버튼의 방울은 가리킬 때 드러나는 바탕과 같은 계열이다. 작은 점이라 조금 더 짙게 한다. */
[data-ui="icon-button"]:is([data-appearance="transparent"], [data-appearance="outlined"]:not([data-variant="primary"])):theme { --jelly-tint: ${tint(FG, 18)}; }
[data-ui="icon-button"][data-variant="danger"]:not([data-appearance="filled"]):theme { --jelly-tint: ${tint(ERROR, 34)}; }

/* 바탕이 없는 버튼의 회색과 붉은 글자는 분홍 위에서 흐리다. 면의 글자색을 물려받는다. */
:is(${CLEAR_ON_PINK}, ${LINK_ON_PINK}):theme { color: inherit; }
@media (hover: hover) { ${CLEAR_ON_PINK}:hover:theme { background: ${tint("currentcolor", 9)}; } }
${CLEAR_ON_PINK}:active:theme { background: ${tint("currentcolor", 17)}; }

/* 쪽 번호는 못 고르는 것과 같은 회색이라 분홍 위에서 더 흐리다. */
${SPEECHES} [data-ui="pagination-button"]:not([data-current], :disabled)${NOT_ON_CARD}:theme { color: ${tint("currentcolor", 84)}; }
/* 고른 줄은 옅은 분홍 대신 글자색을 섞는다. 분홍을 섞으면 어두운 화면에서 포커스 링과 밝기가 가까워진다. */
${SPEECHES} :is([data-ui="side-nav-item"][data-current], ${ui("list-item", "tree-view-item")}[data-selected])${NOT_ON_CARD}:theme { background-color: ${tint("currentcolor", 14)}; }
/* 끈 체크 표시의 옅은 회색은 분홍과 밝기가 같다. */
${SPEECHES} [data-ui="checkbox"]${NOT_ON_CARD}:theme { --color-border-default: ${tint("var(--color-fg-tooltip)", 45)}; --color-border-subtle: ${tint("var(--color-fg-tooltip)", 45)}; }

/* 회색 버튼의 링은 옅은 선의 색이라 회색 면 위에서 보이지 않는다. */
:is(${ui("button", "icon-button")}[data-variant="tertiary"], ${SPEECHES} [data-ui="pagination-button"]):focus-visible:theme { --tw-ring-color: var(--color-focus-primary); }

/* 방울이 태어나는 위아래 끝은 높이를 알아야 정해진다. */
${ui("button", "icon-button", "toggle-button")}:theme { --jelly-tall: var(--spacing-control-medium); }
${(["mini", "small", "large"] as const).map((size) => `${ui("button", "icon-button", "toggle-button")}[data-size="${size}"]:theme { --jelly-tall: var(--spacing-control-${size}); }`).join("\n")}
/* 방울의 간격은 중간 크기 버튼에 맞춘 px이라, 폭이 뚜렷이 다른 것에서 좁히고 넓힌다. */
${ui("button", "icon-button")}[data-size="mini"]:theme { --jelly-spread: 0.5; }
[data-ui="button"][data-size="large"]:theme { --jelly-spread: 1.5; }
[data-ui="icon-button"]:theme { --jelly-spread: 0.45; }
[data-ui="chip"]:theme { --jelly-tall: 24px; }
[data-ui="chip"][data-size="mini"]:theme { --jelly-tall: 20px; }
[data-ui="chip"][data-size="medium"]:theme { --jelly-tall: 32px; }

${PICKS}:theme {
  --jelly-pop: 0; --jelly-fill: 0; --jelly-press: 0; --jelly-b: calc(${eased("var(--jelly-pop)")});
  --jelly-wobble: calc(sin(var(--jelly-pop) * 17) * pow(1 - var(--jelly-pop), 2));
}
${PICKED}:theme { --jelly-pop: 1; --jelly-fill: 1; }

/* 고른 칩은 어두운 화면에서 링과 색이 같다. 링을 떼어 놓아야 보인다. */
[data-ui="chip"][data-selected]:has(> [aria-pressed]:focus-visible):theme { outline: 2px solid var(--color-focus-primary); outline-offset: 2px; }
[data-ui="chip"][data-selected]:theme > [aria-pressed]:focus-visible { box-shadow: none; }

/* 체크박스: 분홍이 가운데서 부풀어 칸을 채우고, 체크가 왼쪽부터 그어진다. */
${BOX}:theme {
  --jelly-corner: 7px; contain: layout; border-radius: var(--jelly-corner);
  scale: calc(1 + 0.14 * var(--jelly-press) + 0.24 * var(--jelly-wobble)) calc(1 - 0.2 * var(--jelly-press) - 0.24 * var(--jelly-wobble));
}
[data-ui="checkbox"]:theme { --jelly-corner: 29%; }
[data-ui="checkbox"][data-variant="circle"]:theme { --jelly-corner: 50%; }
[data-ui="checkbox"]:not([data-color="primary"]):theme { --jelly-tint: var(--color-neutral-fill); }
:not(:checked) ~ ${ui("checkbox-group-box", "table-checkbox")}:not([data-invalid], [data-indeterminate]):theme { border-color: color-mix(in oklab, var(--color-fg-default) 26%, transparent); }
${FILLED_BOX}:theme::before {
  content: ""; position: absolute; inset: -2px; z-index: -1; scale: var(--jelly-fill); background: ${TINT};
  border-radius: calc(var(--jelly-corner) + (50% - var(--jelly-corner)) * (1 - var(--jelly-fill)));
}
:is(:checked ~ ${FILLED_BOX}, ${MIXED}):theme { border-color: transparent; background: none; }
${BOX}:theme > svg { scale: 1; opacity: 1; transition: none; clip-path: inset(-2px calc(100% - 100% * clamp(0, var(--jelly-pop) * 4.5 - 0.35, 1)) -2px -2px); }
/* checkbox는 컴포넌트가 이미 흐리게 한다. */
:disabled ~ [data-ui="checkbox"]:theme { filter: saturate(0.2); }
:disabled ~ [data-ui="checkbox-group-box"]:theme { ${FADED} }
:disabled ~ [data-ui="checkbox-group-box"]:theme > svg { color: var(--color-fg-on-primary); }

/* 라디오: 점이 위에서 톡 떨어져 납작해졌다가 동그래지고, 그 자리에서 분홍이 칸 전체로 번진다. */
[data-ui="radio"]:theme {
  --jelly-hit: clamp(0, (var(--jelly-pop) - 0.14) / 0.8, 1); --jelly-b: calc(${eased("var(--jelly-hit)")}); --jelly-ratio: 0; --jelly-inside: 28px;
  --jelly-fall: clamp(0, var(--jelly-pop) * 6, 1); --jelly-land: clamp(0, (var(--jelly-pop) - 0.16) / 0.84, 1);
  --jelly-flat: calc(sin(var(--jelly-land) * 15) * pow(1 - var(--jelly-land), 2));
  contain: layout; scale: calc(1 + 0.012 * var(--jelly-press) + 0.012 * var(--jelly-wobble)) calc(1 - 0.06 * var(--jelly-press) - 0.05 * var(--jelly-wobble));
}
[data-ui="radio"]:dir(rtl):theme { --jelly-ratio: 1; --jelly-inside: -28px; }
:enabled ~ [data-ui="radio"]:theme { background: radial-gradient(circle at calc(100% * var(--jelly-ratio) + var(--jelly-inside)) 50%, color-mix(in oklab, ${TINT} 24%, var(--color-bg-surface)) calc(100% * var(--jelly-fill)), #0000 calc(100% * var(--jelly-fill) + 1px)) border-box, var(--color-bg-surface); }
@media (hover: hover) { :enabled:hover ~ [data-ui="radio"]:theme { border-color: color-mix(in oklab, var(--color-fg-default) 30%, transparent); } }
:enabled:checked ~ [data-ui="radio"]:theme, :enabled:checked ~ * [data-ui="radio-indicator"]:theme { border-color: ${TINT}; }
@media (hover: hover) { :enabled:checked:hover ~ [data-ui="radio"]:theme { border-color: ${LINE}; } }
[data-ui="radio-indicator"]:theme { overflow: hidden; }
[data-ui="radio-dot"]:theme {
  transition: none; translate: 0 calc(-18px * (1 - var(--jelly-fall) * var(--jelly-fall)) + 2px * var(--jelly-flat));
  scale: calc(0.52 + 0.3 * var(--jelly-flat)) calc(0.52 - 0.24 * var(--jelly-flat));
}
:enabled ~ * [data-ui="radio-dot"]:theme { background: ${TINT}; }

/* 칩과 토글 버튼: 눌렸다가 채워지며 출렁인다. 상태 색을 가진 칩은 그 색의 옅은 바탕으로 찬다. */
:is(${CHIP}, ${TOGGLE}):theme {
  --jelly-empty: 0%; border-color: transparent; color: var(--color-fg-default);
  background: color-mix(in oklab, var(--jelly-face, ${TINT}) calc(100% * clamp(0, var(--jelly-fill), 1)), color-mix(in oklab, var(--color-fg-default) var(--jelly-empty), ${GRAY}));
  scale: calc(1 + 0.05 * var(--jelly-press) + 0.09 * var(--jelly-wobble)) calc(1 - 0.12 * var(--jelly-press) - 0.16 * var(--jelly-wobble));
}
@media (hover: hover) { :is(${CHIP}, ${TOGGLE}):hover:theme { --jelly-empty: 6%; } }
:is(${CHIP}[data-selected], ${TOGGLE}[data-pressed]):theme { color: var(--color-fg-on-primary); }
${(["success", "warning", "error", "info"] as const).map((color) => `${CHIP}[data-color="${color}"]:theme { --jelly-face: var(--color-${color}-subtle); --jelly-tint: var(--color-${color}); }
${CHIP}[data-selected][data-color="${color}"]:theme { border-color: var(--color-${color}-border); color: var(--color-${color}-fg); }`).join("\n")}

/*
 * 별점: 누른 별은 손을 떼는 즉시 뛰고, 새로 찬 나머지 별은 누른 별에서 가까운 것부터 뒤따른다. 이미 차 있던 별을 눌러도 뛰도록 tap으로 따로 센다.
 * 별을 채우는 분홍은 줄 전체를 흐르는 물 하나라, 가리킨 곳까지 왼쪽부터 차오르고 떠나면 오른쪽부터 빠진다.
 */
[data-ui="rating"]:theme { --jelly-level: var(--rating-value); --jelly-score: var(--rating-value); }
[data-ui="rating"]:theme > label { scale: none; transition: none; }
[data-ui="rating-star-fill"]:theme { width: 100% !important; clip-path: inset(0 calc(100% - 100% * clamp(0, var(--jelly-level) - var(--rating-index), 1)) 0 0); }
[data-ui="rating-star-fill"]:dir(rtl):theme { clip-path: inset(0 0 0 calc(100% - 100% * clamp(0, var(--jelly-level) - var(--rating-index), 1))); }
${STAR}:theme {
  --jelly-tap: 0; --jelly-at: var(--jelly-pop); --jelly-b: calc(${eased("var(--jelly-at)")});
  --jelly-hop: clamp(0, var(--jelly-at) * 2.7, 1); --jelly-land: clamp(0, (var(--jelly-at) - 0.36) / 0.64, 1);
  --jelly-flat: calc(sin(var(--jelly-land) * 13) * pow(1 - var(--jelly-land), 2));
  contain: layout; transform-origin: 50% 85%; translate: 0 calc(-28px * var(--jelly-hop) * (1 - var(--jelly-hop)));
  scale: calc(1 + 0.12 * var(--jelly-press) + 0.26 * var(--jelly-flat)) calc(1 - 0.22 * var(--jelly-press) - 0.26 * var(--jelly-flat));
}
label:has(:checked) > ${STAR}:theme { --jelly-tap: 1; --jelly-at: var(--jelly-tap); }

/*
 * 고른 자리를 따라 움직이는 모양은 자리나 크기를 바꾸지 않고 clip-path로 오려 그린다. left나 width를 바꾸면 화면 배치를 매번 다시 계산하고,
 * 여러 단(columns)으로 놓인 화면에서는 그 계산이 페이지 전체로 번져 끊긴다. 오려 낼 수 없으면 contain: layout size로 그 칸 안에 가둔다.
 * 크기에 움직이는 값을 넣으면 결과가 같아도 다시 계산한다.
 */
/* 옮겨 다니는 표시: 앞쪽 끝이 먼저 건너가고 뒤쪽 끝이 용수철로 따라붙는다. 뒤쪽이 지나치면 그만큼 눌려 좁아졌다가 돌아온다. */
${LISTS}:theme {
  --jelly-la: var(--glide-start, 0px); --jelly-lb: var(--glide-start, 0px); --jelly-ra: var(--glide-end, 0px); --jelly-rb: var(--glide-end, 0px);
  --jelly-ahead: calc((1 + var(--glide-direction, 1)) / 2); --jelly-give: calc((var(--glide-end, 0px) - var(--glide-start, 0px)) * 0.22);
  --jelly-start: calc(var(--jelly-la) * (1 - var(--jelly-ahead)) + min(var(--jelly-lb), var(--glide-start, 0px) + var(--jelly-give)) * var(--jelly-ahead));
  --jelly-end: calc(var(--jelly-ra) * var(--jelly-ahead) + max(var(--jelly-rb), var(--glide-end, 0px) - var(--jelly-give)) * (1 - var(--jelly-ahead)));
  --jelly-pull: calc(var(--jelly-end) - var(--jelly-start) - var(--glide-end, 0px) + var(--glide-start, 0px));
}
[data-ui="segmented-control-indicator"]:theme {
  --jelly-squash: clamp(-2px, 0.07 * var(--jelly-pull), 5px);
  transform: none !important; transition: none; top: 0; bottom: 0; width: 100% !important; border-radius: 0;
  clip-path: inset(calc(4px + var(--jelly-squash)) calc(100% - var(--jelly-end)) calc(4px + var(--jelly-squash)) var(--jelly-start) round var(--radius-control-small));
}
[data-ui="segmented-control"]:has(:checked:disabled):theme > [data-ui="segmented-control-indicator"] { ${FADED} }
:checked:disabled ~ ${OPTION}:theme { color: color-mix(in oklab, var(--color-fg-default) 45%, transparent); }
/* 키보드로 옮기면 링이 칸이 아니라 젤리를 감싸 함께 늘어나고, 방울은 링 바깥에서 튄다. */
:checked ~ ${OPTION}:theme { box-shadow: none; }
:focus-visible ~ ${OPTION}:theme { --jelly-out: 4px; }
[data-ui="segmented-control"]:has(:checked:focus-visible):theme::before {
  --jelly-squash: clamp(-2px, 0.07 * var(--jelly-pull), 5px); content: ""; position: absolute; pointer-events: none; opacity: var(--glide-on, 0);
  left: var(--jelly-start); width: calc(var(--jelly-end) - var(--jelly-start)); top: calc(4px + var(--jelly-squash)); bottom: calc(4px + var(--jelly-squash));
  border-radius: var(--radius-control-small); outline: 2px solid var(--color-focus-primary); outline-offset: 2px;
}
${ui("tabs-tab", "segmented-control-option")}:theme { --jelly-pop: 0; --jelly-b: calc(${eased("var(--jelly-pop)")}); }
:is([data-ui="tabs-tab"][data-selected], :checked ~ ${OPTION}):theme { --jelly-pop: 1; }
[data-ui="tabs-tab"]:theme { border-color: transparent; }
[data-ui="tabs-list"]:theme::after {
  content: ""; position: absolute; bottom: -2px; pointer-events: none; background: ${TINT}; opacity: var(--glide-on, 0);
  left: 0; width: max(100%, var(--glide-end, 0px)); height: 8px;
  clip-path: inset(calc(8px - clamp(2.5px, 4px - 0.05 * var(--jelly-pull), 8px)) calc(100% - var(--jelly-end) + 8px) 0 calc(var(--jelly-start) + 8px) round 9px);
}

/* 스위치: 앞 끝(p)이 먼저 건너가고 뒤 끝(q)이 따라붙는다. 뒤 끝이 벽을 지나치려 하면 그만큼 벽에 눌려 좁아진다. */
${SWITCH}:theme { --jelly-p: 0; --jelly-q: 0; --jelly-w: 48px; --jelly-h: 28px; }
${SWITCH}[data-size="small"]:theme { --jelly-w: 38px; --jelly-h: 22px; }
:checked ~ ${SWITCH}:theme { --jelly-p: 1; --jelly-q: 1; }
[data-ui="switch"]:theme {
  width: var(--jelly-w); height: var(--jelly-h); overflow: hidden; background: color-mix(in oklab, var(--color-fg-default) 10%, transparent);
  box-shadow: var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000);
}
/* 채움은 손잡이를 따라 진해진다. */
[data-ui="switch"]:theme::before { content: ""; position: absolute; inset: 0; border-radius: inherit; background: ${TINT}; opacity: clamp(0, var(--jelly-q), 1); }
/* 손잡이는 그림자가 있어 오려 낼 수 없다. 요소는 트랙만 한 채로 두고 안쪽의 가상 요소만 움직인다. */
[data-ui="switch-thumb"]:theme {
  --jelly-run: calc(var(--jelly-w) - var(--jelly-h)); --jelly-tail: min(var(--jelly-p), var(--jelly-q)); --jelly-head: max(var(--jelly-p), var(--jelly-q));
  --jelly-pull: calc(var(--jelly-head) - var(--jelly-tail)); --jelly-bump: max(0, var(--jelly-q) - 1, 0 - var(--jelly-q));
  --jelly-y: calc(3px + var(--jelly-pull) * 3px * (1 - var(--jelly-bump)) - var(--jelly-bump) * 3px);
  --jelly-x: calc(3px + var(--jelly-run) * (clamp(0, var(--jelly-tail), 1) + max(0, var(--jelly-q) - 1) * 0.9));
  --jelly-long: calc(var(--jelly-h) - 6px + var(--jelly-run) * (min(var(--jelly-head), 1) - max(var(--jelly-tail), 0)) - var(--jelly-run) * var(--jelly-bump) * 0.9);
  contain: layout size; translate: none; top: 0; left: 0; width: var(--jelly-w); height: var(--jelly-h); background: none; box-shadow: none;
}
[data-ui="switch-thumb"]:theme::before {
  content: ""; position: absolute; top: var(--jelly-y); bottom: var(--jelly-y); left: var(--jelly-x); width: var(--jelly-long); border-radius: 99px; background: #fff; box-shadow: 0 1px 3px #0000002e;
}
/* 고대비에서는 라이브러리가 손잡이 요소의 바탕을 시스템 색으로 칠하므로 그 요소를 오려 쓴다. */
@media (forced-colors: active) {
  [data-ui="switch-thumb"]:theme { clip-path: inset(var(--jelly-y) calc(100% - var(--jelly-x) - var(--jelly-long)) var(--jelly-y) var(--jelly-x) round 99px); }
  [data-ui="switch-thumb"]:theme::before { display: none; }
}
:disabled ~ ${SWITCH}:theme { ${FADED} }`;

const PICK_COLORS = "color 160ms, border-color 160ms, box-shadow 160ms";
const UNPRESS = "--jelly-press 260ms cubic-bezier(0.2, 1.8, 0.4, 1)";
const FILL = "--jelly-fill 260ms cubic-bezier(0.25, 1.3, 0.5, 1)";

/** 움직임. 움직임 줄이기를 켜면 통째로 빠진다. */
export const PICK_MOTION = `
/* scale: 1은 방울을 놓을 기준이 된다. position을 바꾸면 앱이 className으로 정한 자리가 풀린다. */
${BUTTON}:theme { scale: 1; transition: scale ${SPRING}, background-color 160ms ease-out, border-color 160ms, color 160ms; }
${BUTTON}${ON}:active:theme { scale: 1.045 0.88; transition: scale ${PRESS}, background-color 90ms; }
/* 누르는 동안 0으로 되돌렸다가, 놓을 때 1까지 가는 전환이 한 번 재생된다. */
${BURSTING}:theme::before, ${BURSTING}:theme::after { z-index: -1; transition: --jelly-burst 620ms ${FLY}; --jelly-burst: 1; }
${BURSTING}:theme::before { ${flecks(BUTTON_DROPS.left, { travel: "var(--jelly-burst)", x: "13%" })} }
${BURSTING}:theme::after { ${flecks(BUTTON_DROPS.right, { travel: "var(--jelly-burst)", x: "85%" })} }
${BURSTING}${ON}:active:theme::before, ${BURSTING}${ON}:active:theme::after { --jelly-burst: 0; transition: none; }

${PICKS}:theme { transition: --jelly-pop 0s, --jelly-fill 160ms ease-out, ${UNPRESS}, ${PICK_COLORS}; }
${PICKED}:theme { transition: --jelly-pop 800ms linear, ${FILL}, ${UNPRESS}, ${PICK_COLORS}; }
${PRESSED}:theme { --jelly-press: 1; }
/* 표의 체크박스는 줄마다 있고 한꺼번에도 바뀌어 튀기지 않는다. */
${ui("checkbox", "checkbox-group-box")}:theme::after { z-index: -2; ${flecks(BOX_DROPS, { travel: "var(--jelly-b)", x: "50%" })} }
[data-ui="radio"]:theme { transition: --jelly-pop 0s, --jelly-fill 240ms ease-out, ${UNPRESS}, ${PICK_COLORS}; }
:checked ~ [data-ui="radio"]:theme { transition: --jelly-pop 800ms linear, --jelly-fill 520ms cubic-bezier(0.3, 0.6, 0.3, 1), ${UNPRESS}, ${PICK_COLORS}; }
[data-ui="radio"]:theme::after { ${flecks(RADIO_DROPS, { travel: "var(--jelly-b)", x: "100% * var(--jelly-ratio) + var(--jelly-inside)" })} }
:is(${CHIP}, ${TOGGLE}):theme::before { z-index: -1; ${flecks(CHIP_DROPS.left, { travel: "var(--jelly-b)", x: "22%" })} }
:is(${CHIP}, ${TOGGLE}):theme::after { z-index: -1; ${flecks(CHIP_DROPS.right, { travel: "var(--jelly-b)", x: "89%" })} }

[data-ui="rating"]:theme { transition: --jelly-level 200ms cubic-bezier(0.25, 0.8, 0.4, 1); }
${STAR}:theme { transition: --jelly-pop 0s, --jelly-tap 0s, ${UNPRESS}; }
label:is(:has(:checked), :has(~ label :checked)) > ${STAR}:theme { transition: --jelly-pop 750ms calc(28ms * max(0, var(--jelly-score) - 1 - var(--rating-index))) linear, --jelly-tap 0s, ${UNPRESS}; }
label:has(:checked):has(:checked) > ${STAR}:theme { transition: --jelly-tap 750ms linear, --jelly-press 120ms ease-out; }
label:active:has(:enabled) > ${STAR}:theme { --jelly-press: 1; transition: --jelly-pop 0s, --jelly-tap 0s, --jelly-press 70ms ease-out; }
label:has(:checked) > ${STAR}:theme::after { z-index: -1; ${flecks(STAR_DROPS, { travel: "var(--jelly-b)", x: "50%" })} }

${LISTS}[data-gliding]:theme { transition: ${["la", "ra"].map((edge) => `--jelly-${edge} 190ms cubic-bezier(0.3, 0, 0.2, 1)`).join(", ")}, ${["lb", "rb"].map((edge) => `--jelly-${edge} ${GLIDE} 40ms`).join(", ")}; }
/* 표시가 건너가는 동안 기다렸다가 도착한 쪽 끝에서 튄다. */
${ui("tabs-tab", "segmented-control-option")}:theme { scale: 1; transition: --jelly-pop 0s, color 160ms, scale ${SPRING}; }
:is([data-ui="tabs-tab"][data-selected], :checked ~ ${OPTION}):theme { transition: --jelly-pop 700ms 130ms linear, color 160ms, scale ${SPRING}; }
:is(label:active > :enabled ~ ${OPTION}, [data-ui="tabs-tab"]:enabled:active):theme { scale: 1.05 0.88; transition: scale 90ms; }
[data-ui="tabs-tab"]:theme::after { ${flecks(TAB_DROPS, { ...ARRIVED, y: "100% - 28px" })} }
${OPTION}:theme::after { ${flecks(SEGMENT_DROPS, { ...ARRIVED, y: "5px" })} }

${SWITCH}:theme { transition: --jelly-p 170ms cubic-bezier(0.3, 0, 0.2, 1), --jelly-q ${SPRING} 60ms; }
/* 켤 때만 손잡이가 벽에 닿는 순간 작게 튄다. */
[data-ui="switch-thumb"]:theme::after { --jelly-burst: 0; ${drops(SWITCH_DROPS, { travel: "var(--jelly-burst)" })} }
:checked ~ [data-ui="switch-thumb"]:theme::after { --jelly-burst: 1; transition: --jelly-burst 560ms 110ms ${FLY}; }`;
