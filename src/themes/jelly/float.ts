import { FG, tint } from "./colors";
import { drops, flecks, type Drop, type Fleck } from "./drops";
import { alsoWatch, eased, FLY, GLIDE, SPRING, TIMES, TRAIL } from "./motion";

/** 열리고 뜨는 것: Menu, Select 목록, Popover, Tooltip, 토스트, Modal, Drawer, BottomSheet. 여는 쪽에서 자라 나오거나 떨어지고 밀려 들어와 출렁인다. */

const LISTS = `:is([data-ui="menu"], [data-ui="select-list"])`;
/** 안쪽에서 스크롤하는 창. 메뉴는 스스로 스크롤하므로 자리를 재지 않는다. */
const HOLDERS = `:is([data-ui="select-panel"], [data-ui="popover"])`;
const ITEMS = `:is([data-ui="menu-item"], [data-ui="select-option"])`;
const BESIDE = `:is([data-side="left"], [data-side="right"])`;
const TOAST = `[data-ui="toast"]`;
const ACTION = `[data-ui="action-toast"]`;
/** 닫히는 동안에는 포인터를 받지 않는다. 그때 애니메이션을 빼 두어야, 사라지기 전에 다시 띄워도 새로 튄다. */
const ASKING = `${ACTION}:not(.pointer-events-none)`;
const SHEETS = `:is(${TOAST}, ${ACTION})`;
const CLOSES = `:is([data-ui="modal-close"], [data-ui="drawer-close"], [data-ui="bottom-sheet-close"])`;
const LEAVE = "cubic-bezier(0.5, 0, 0.9, 0.5)";

/** 위로 뜬 것에서는 위쪽에서 튄다. */
const corners = (isUp: boolean): Drop[] => {
  const [edge, way] = isUp ? [0, -1] : [1, 1];
  return [
    [0.8, edge, 9, 17 * way, 4],
    [0.97, edge, 17, 5 * way, 2.5],
    [0.16, edge, -8, 14 * way, 3],
    [0.5, edge, 3, 20 * way, 3, true],
    [0, 0.7, -17, 4, 3, true],
    [1, 0.45, 18, -3, 3.5, true],
  ];
};
/** 양 끝에서 바깥으로 튄다. 위아래에는 다른 토스트가 쌓여 있을 수 있다. */
const beside = (isUp: boolean): Drop[] => {
  const [edge, way] = isUp ? [0.15, -1] : [0.85, 1];
  return [
    [0.03, edge, -24, 19 * way, 6],
    [0.97, edge, 20, 27 * way, 4.5],
    [0.99, 0.5, 31, 7 * way, 3.5],
    [0.01, 0.5, -33, 2 * way, 3.5, true],
    [0.8, edge, 8, 34 * way, 4, true],
    [0.22, edge, -8, 32 * way, 3, true],
  ];
};
/** 묻는 토스트의 양 끝. 옆 가장자리의 가운데 가까이에서 잰다. */
const SHEET_DROPS: Record<"left" | "right", Fleck[]> = {
  left: [
    [0, -6, -36, -16, 5.5],
    [2, 6, -40, 6, 3.5, true],
  ],
  right: [
    [0, -8, 32, -22, 4.5],
    [0, 4, 42, 2, 3.5],
    [-8, -10, 22, -32, 3.5, true],
  ],
};
const LANDED: Drop[] = [
  [0.02, 0.98, -30, -14, 5.5],
  [0.98, 0.99, 26, -20, 4],
  [0.9, 1, 17, 14, 3],
  [0.1, 1, -14, 16, 3.5, true],
  [0, 0.9, -22, -30, 3, true],
  [1, 0.88, 32, -4, 3.5, true],
  [0.55, 1, 4, 20, 3, true],
];
const FROM_RIGHT: Drop[] = [
  [0, 0.42, -26, -20, 5.5],
  [0, 0.5, -34, 4, 3.5],
  [0, 0.6, -18, 18, 4],
  [0, 0.25, -24, -10, 4, true],
  [0, 0.74, -28, 8, 4.5, true],
  [0, 0.86, -16, -14, 3, true],
];
const FROM_BELOW: Drop[] = [
  [0.42, 0, -16, -26, 5.5],
  [0.56, 0, 10, -34, 3.5],
  [0.66, 0, 24, -18, 4],
  [0.22, 0, -14, -22, 4, true],
  [0.82, 0, 16, -24, 4.5, true],
  [0.33, 0, 4, -30, 3, true],
];

export const FLOAT_KEYFRAMES = `
@keyframes jelly-shrink { to { scale: 0.86 0.6; opacity: 0; } }
@keyframes jelly-shrink-x { to { scale: 0.6 0.86; opacity: 0; } }
/* transform으로 자리를 잡는 날짜 창은 여는 쪽(jelly-unfold)처럼 자리 뒤에 더해 줄인다. */
@keyframes jelly-fold { from { transform: scale(1); } to { transform: scale(calc(0.86 - 0.26 * var(--jelly-beside, 0)), calc(0.6 + 0.26 * var(--jelly-beside, 0))); } }
@keyframes jelly-tip-out { to { scale: 0.3; opacity: 0; } }
@keyframes jelly-rise { from { translate: 0 calc(9px * var(--jelly-away)); } }
@keyframes jelly-trail { from { translate: 0 calc(8px * var(--jelly-away)); opacity: 0; } }
@keyframes jelly-toast-out { 30% { transform: translateY(calc(var(--jelly-below) * -10%)) scale(0.97, 1.08); opacity: 1; } to { transform: translateY(calc(var(--jelly-below) * 110%)) scale(0.6, 0.5); opacity: 0; } }
@keyframes jelly-leave { from { opacity: 1; } 35% { transform: translate(-50%, -50%) scale(1.02, 0.96); opacity: 1; } to { transform: translate(-50%, calc(-50% - 22px)) scale(0.86, 0.9); opacity: 0; } }
@keyframes jelly-drawer-out { from { transform: none; } 28% { transform: scale(1.03, 1); --jelly-bulge: 0.35; } to { transform: translateX(101%); --jelly-bulge: 0; } }
@keyframes jelly-sheet-out { 45% { --jelly-bulge: 0.85; } to { --jelly-bulge: 0.7; } }`;

export const FLOAT = `
/* 짚은 항목을 감싸는 젤리. 다른 항목으로 가면 앞쪽 끝이 먼저 건너가고 뒤쪽 끝이 따라붙는다. */
${LISTS}:theme {
  --jelly-la: var(--glide-start, 0px); --jelly-lb: var(--glide-start, 0px); --jelly-ra: var(--glide-end, 0px); --jelly-rb: var(--glide-end, 0px);
  --jelly-ahead: calc((1 + var(--glide-direction, 1)) / 2); --jelly-give: calc((var(--glide-end, 0px) - var(--glide-start, 0px)) * 0.22);
  --jelly-start: calc(var(--jelly-la) * (1 - var(--jelly-ahead)) + min(var(--jelly-lb), var(--glide-start, 0px) + var(--jelly-give)) * var(--jelly-ahead));
  --jelly-end: calc(var(--jelly-ra) * var(--jelly-ahead) + max(var(--jelly-rb), var(--glide-end, 0px) - var(--jelly-give)) * (1 - var(--jelly-ahead)));
  --jelly-pull: calc(var(--jelly-end) - var(--jelly-start) - var(--glide-end, 0px) + var(--glide-start, 0px)); --jelly-on: var(--glide-on, 0); isolation: isolate;
}
${LISTS}:theme::before {
  --jelly-thin: clamp(-2px, 0.09 * var(--jelly-pull), 7px); content: ""; position: absolute; z-index: -1; pointer-events: none;
  top: var(--jelly-start); height: calc(var(--jelly-end) - var(--jelly-start)); left: calc(6px + var(--jelly-thin)); right: calc(6px + var(--jelly-thin));
  border-radius: 14px; background: var(--color-primary-subtle); opacity: var(--jelly-on); scale: calc(0.9 + 0.1 * var(--jelly-on));
}
[data-ui="menu"]:has(:is([data-danger][tabindex="0"], [tabindex="0"] > [data-danger])):theme::before { background: color-mix(in oklab, var(--color-error) 15%, transparent); }
${ITEMS}:theme { background: none; }
/* 짚은 항목의 옅은 글도 분홍 위에서 읽히게 진하게 한다. */
/* 링크인 메뉴 항목은 바깥 요소가 tabindex를 갖는다. */
:is([data-ui="menu-item"][tabindex="0"], [role="menuitem"][tabindex="0"] > [data-ui="menu-item"], [data-ui="select-option"][data-active]):theme { --color-fg-muted: ${tint(FG, 84)}; --color-fg-subtle: ${tint(FG, 84)}; }
/* 하위 메뉴로 들어가면 젤리는 그쪽으로 가고, 연 항목에는 바탕이 남는다. */
[data-ui="menu-item"][aria-expanded="true"]:not([tabindex="0"]):theme { background: var(--color-primary-subtle); }
/* 검색하는 Select는 안쪽 입력이 포커스를 받는다. */
[data-ui="select"][data-variant="box"]:has(:focus-visible):theme { border-color: var(--color-focus-primary); box-shadow: 0 0 0 1px var(--color-focus-primary); }
/* 라벨이 윗선에 끼는 칸은 라벨 자리가 끊긴 안쪽의 fieldset이 선을 그린다. */
[data-ui="select"][data-floating][data-variant="box"]:has(:focus-visible):theme { border-color: transparent; box-shadow: none; }
[data-ui="select"][data-floating]:not([data-invalid]):has(:focus-visible):theme > fieldset { border-width: 2px; border-color: var(--color-focus-primary); }
[data-ui="menu-item"]:not([data-danger], [data-disabled]):theme svg:not([data-icon="check"]) { color: color-mix(in oklab, var(--color-primary-fg) 80%, transparent); }
[data-ui="select-option"][data-selected]:not([data-disabled]):theme { color: var(--color-fg-default); font-weight: 600; }
[data-ui="select-option"][data-selected]:theme::after { content: ""; flex: none; align-self: center; width: 9px; height: 9px; border-radius: 50%; background: oklch(from var(--color-primary) calc(l - 0.13) calc(c * 1.25) h); }

/* 넘길 달이 없어도 포커스를 잃지 않게 disabled 대신 aria-disabled만 붙는다. */
@media (hover: hover) { [data-ui="picker-navigation"]:not([aria-disabled]):hover:theme { background: ${tint(FG, 14)}; } }

/* 아래에 작은 방울 둘이 따라 올라온다. */
[data-ui="tooltip"]:theme { --jelly-away: 1; }
[data-ui="tooltip"][data-side="bottom"]:theme { --jelly-away: -1; }
[data-ui="tooltip"]${BESIDE}:theme { --jelly-away: 0; }`;

export const FLOAT_MOTION = `
${LISTS}:theme { transition: --jelly-on 140ms ease-out, ${TRAIL}; }
${LISTS}[data-gliding]:theme { transition: --jelly-on 140ms ease-out, ${["la", "ra"].map((edge) => `--jelly-${edge} 130ms cubic-bezier(0.3, 0, 0.2, 1)`).join(", ")}, ${["lb", "rb"].map((edge) => `--jelly-${edge} ${GLIDE} 25ms`).join(", ")}, ${TRAIL}; }
${ITEMS}:theme { transition: scale ${SPRING}, color 120ms; }
${ITEMS}:not([data-disabled]):active:theme { scale: 1.02 0.88; transition: scale 80ms; }
[data-ui="menu-item"]:theme [data-icon="check"] { transition: scale ${SPRING}, opacity 120ms; }
[data-ui="select-option"][data-selected]:theme::after { animation: ${TIMES.bubble} 120ms backwards; }

${HOLDERS}:theme { ${alsoWatch(TIMES.popY, "ui-fade-in 90ms ease-out")} }
${HOLDERS}${BESIDE}:theme { ${alsoWatch(TIMES.popX, "ui-fade-in 90ms ease-out")} }
/* 메뉴는 여는 버튼의 모서리에서 비스듬히 자라므로 어느 쪽에 떠도 옆으로 늘어난다. */
[data-ui="menu"]:theme { animation: ${TIMES.popX}, ui-fade-in 90ms ease-out; }
${HOLDERS}[data-closing]:theme { ${alsoWatch(`jelly-shrink 130ms ${LEAVE} forwards`)} }
${HOLDERS}${BESIDE}[data-closing]:theme { ${alsoWatch(`jelly-shrink-x 130ms ${LEAVE} forwards`)} }
[data-ui="menu"][data-closing]:theme { animation: jelly-shrink-x 130ms ${LEAVE} forwards; }
${([["bottom", "var(--jelly-x) 0"], ["top", "var(--jelly-x) 100%"], ["right", "0 var(--jelly-y)"], ["left", "100% var(--jelly-y)"]] as const)
  .map(([side, origin]) => `:is([data-ui="select-panel"], [data-ui="popover"], [data-ui="tooltip"])[data-side="${side}"]:theme { transform-origin: ${origin}; }`).join("\n")}
:is([data-ui="select-panel"], [data-ui="popover"], [data-ui="tooltip"]):theme { --jelly-x: clamp(18px, var(--opener-x, 50%), 100% - 18px); --jelly-y: clamp(18px, var(--opener-y, 50%), 100% - 18px); }

[data-ui="select"]:theme { scale: 1; transition: scale ${SPRING}, background-color 160ms, border-color 160ms, box-shadow 160ms; }
[data-ui="select"]:enabled:active:theme { scale: 1.02 0.88; transition: scale 90ms; }
[data-ui="select"]:theme > svg:last-child { transition: rotate ${SPRING}; }

[data-ui="tooltip"]:theme { animation: ${TIMES.bubble}, ui-fade-in 70ms ease-out, jelly-rise 260ms cubic-bezier(0.2, 0.8, 0.3, 1); }
[data-ui="tooltip"][data-closing]:theme { animation: jelly-tip-out 110ms ease-in forwards; }
[data-ui="tooltip"]:is([data-side="top"], [data-side="bottom"]):theme::after {
  content: ""; position: absolute; left: calc(var(--jelly-x) - 9px); width: 18px; height: 14px; top: 100%; scale: 1 var(--jelly-away); opacity: clamp(0, var(--splash-drops), 1);
  background: radial-gradient(circle at 11px 5px, var(--color-bg-tooltip) 2.3px, #0000 2.8px), radial-gradient(circle at 7px 10px, var(--color-bg-tooltip) 1.2px, #0000 1.7px);
  animation: jelly-trail 420ms 90ms cubic-bezier(0.2, 0.8, 0.3, 1) both;
}
[data-ui="tooltip"][data-side="bottom"]:theme::after { top: auto; bottom: 100%; }

/* 아래(좁은 화면에서는 위)에서 튀어 올라와 통통거리고, 쌓이면 먼저 있던 것이 밀려나며 출렁인다. */
${SHEETS}:theme { --jelly-below: 1; }
@media (max-width: 639px) { ${SHEETS}:theme { --jelly-below: -1; } }
${TOAST}.ui-toast:theme { animation: ${TIMES.toast}, ui-fade-in 80ms ease-out; }
${TOAST}.ui-toast[data-closing]:theme { animation: jelly-toast-out 220ms ${LEAVE} forwards; }
/* 묻는 토스트는 넘친 것을 자르지 않아 양옆의 방울을 제가 그린다. */
${ACTION}:theme { isolation: isolate; }
${ASKING}:theme { animation: ${TIMES.sheet}; }
${ACTION}:theme::before, ${ACTION}:theme::after { z-index: -1; --jelly-pop: 0; --jelly-b: calc(${eased("var(--jelly-pop)")}); --jelly-tint: var(--color-bg-toast); }
${ASKING}:theme::before, ${ASKING}:theme::after { animation: jelly-pop 760ms 150ms linear; }
${ACTION}:theme::before { ${flecks(SHEET_DROPS.left, { travel: "var(--jelly-b)", x: "14px" })} }
${ACTION}:theme::after { ${flecks(SHEET_DROPS.right, { travel: "var(--jelly-b)", x: "100% - 14px" })} }
[data-ui="toast-icon"]:not([data-type="loading"]):theme { animation: ${TIMES.bubble} 160ms backwards; }
/* react-hot-toast가 인라인으로 적은 시간을 바꾼다. */
.ui-toaster:theme > div { transition-duration: ${SPRING.split(" ")[0]} !important; transition-timing-function: var(--jelly-spring) !important; }

/* 모달은 툭 떨어져 앉으며 납작해졌다가 통통거린다. */
[data-ui="modal"]:theme { transform-origin: 50% 100% !important; animation: ${TIMES.land}, ui-fade-in 90ms ease-out; }
[data-ui="modal"][inert]:theme { animation: jelly-leave 200ms ${LEAVE} forwards; }
/* 드로어와 바텀시트는 앞선 가장자리가 볼록하게 밀려 들어온다. */
[data-ui="drawer"]:theme {
  --jelly-bulge: 0; --jelly-corner: calc(26px + 26px * var(--jelly-bulge)) calc(26px + (50% - 26px) * var(--jelly-bulge));
  transform-origin: 100% 50% !important; animation: ${TIMES.slideX}; border-top-left-radius: var(--jelly-corner); border-bottom-left-radius: var(--jelly-corner);
}
[data-ui="drawer"][inert]:theme { animation: jelly-drawer-out 260ms cubic-bezier(0.5, 0, 0.8, 0.5) forwards; }
/* 끄는 동안에는 가장자리가 늦게 따라와(late) 볼록해지고, 놓으면 출렁이며 제자리로 온다. */
[data-ui="bottom-sheet"]:theme {
  --jelly-late: var(--sheet-pull, 0px); --jelly-gap: calc(var(--sheet-pull, 0px) - var(--jelly-late)); --jelly-bulge: clamp(0, max(var(--jelly-gap), -1 * var(--jelly-gap)) / 90px, 0.8);
  --jelly-corner: calc(28px + (50% - 28px) * var(--jelly-bulge)) calc(28px + 18px * var(--jelly-bulge));
  transform-origin: 50% 100% !important; transition: --jelly-late ${SPRING}; animation: ${TIMES.slideY}; border-top-left-radius: var(--jelly-corner); border-top-right-radius: var(--jelly-corner);
}
/* 가라앉는 것은 컴포넌트가 하고, 가장자리만 뒤처져 볼록해진다. */
[data-ui="bottom-sheet"][inert]:theme { animation: jelly-sheet-out 400ms linear forwards; }
[data-ui="bottom-sheet-handle"]:theme { transition: scale ${SPRING}; }
:active > [data-ui="bottom-sheet-handle"]:theme { scale: 1.25 0.8; transition: scale 90ms; }
${CLOSES}:theme { transition: scale ${SPRING}, color 160ms; }
${CLOSES}:active:theme { scale: 1.12 0.8; transition: scale 80ms; }

/* 자르는 패널 뒤에서 튀는 방울. 컴포넌트가 그리고, 끝나면 지운다. */
[data-ui="splash"]:theme::before { --jelly-b: calc(${eased("var(--jelly-pop)")}); --jelly-delay: 90ms; animation: jelly-burst 640ms var(--jelly-delay) ${FLY} both, jelly-pop 640ms var(--jelly-delay) linear both; }
[data-ui="splash"][data-of="modal"]:theme::before { --jelly-delay: 195ms; }
[data-ui="splash"]:is([data-of="drawer"], [data-of="bottom-sheet"]):theme::before { --jelly-delay: 230ms; }
[data-ui="splash"][data-of="toast"]:theme::before { --jelly-delay: 150ms; }
[data-ui="splash"][data-of="toast"]:theme { --jelly-tint: var(--color-bg-toast); }
${([
  [`:is([data-of="menu"], [data-of="select-panel"], [data-of="popover"])`, corners(false)],
  [`:is([data-of="menu"], [data-of="select-panel"], [data-of="popover"])[data-side="top"]`, corners(true)],
  [`[data-of="toast"][data-side="bottom"]`, beside(true)],
  [`[data-of="toast"][data-side="top"]`, beside(false)],
  [`[data-of="modal"]`, LANDED],
  [`[data-of="drawer"]`, FROM_RIGHT],
  [`[data-of="bottom-sheet"]`, FROM_BELOW],
] as const).map(([selector, list]) => `[data-ui="splash"]${selector}:theme::before { ${drops(list, { travel: "var(--jelly-burst)", swell: "var(--jelly-b)" })} }`).join("\n")}`;
