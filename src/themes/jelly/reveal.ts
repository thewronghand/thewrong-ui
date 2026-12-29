import { GRAY, LINE, tint } from "./colors";
import { arriving, LIVE_ANIMATION } from "./field";
import { edge, flecks, ui, type Fleck } from "./drops";
import { alsoWatch, eased, FLY, PRESS, SPRING, TIMES } from "./motion";

/** 펼치고 나타나고 기다리는 것과, 나머지 누르는 것: 아코디언, 대화, 라이트박스, 스피너, 스피드 다이얼, 복사, 카드. */

const TRIGGER = `[data-ui="speed-dial-trigger"]`;
const DIAL_ITEM = `[data-ui="speed-dial"]:theme [role="menuitem"]`;
const COPYABLE = `[data-ui="copyable-text"]`;
/** 새로 그려진 확인 표시. */
const COPIED = `:is(${COPYABLE}[data-copied]:theme > svg, [data-ui="icon-button"]:theme > svg.ui-motion-pop)`;
const LIGHTBOX = `[data-ui="lightbox"]:theme img`;
const TIPS = ui("lightbox-control", "chat-scroll-button", "alert-close", "chip-remove", "info-tooltip");

const DIAL_DROPS: Fleck[] = [
  [-10, edge(-1, 8), -13, -15, 3.4],
  [12, edge(-1, 9), 14, -14, 4],
  [20, edge(-1, 18), 17, -4, 2.4],
  [-20, edge(-1, 22), -17, 1, 2.6, true],
  [-10, edge(1, -8), -8, 13, 2.8, true],
  [14, edge(1, -9), 13, 11, 3, true],
];
const COPY_DROPS: Fleck[] = [
  [3, -4, 7, -10, 2.2],
  [-4, -4, -7, -8, 1.6],
  [4, 3, 10, 5, 1.6, true],
];

/** 말한 쪽의 반대편 위 모서리에서 튄다. */
const BUBBLE_DROPS: Fleck[] = [
  [0, -4, 10, -11, 3.2],
  [6, 4, 15, -3, 2.1],
  [-12, -7, 3, -14, 2.3],
  [-24, -7, -4, -11, 1.8, true],
  [7, 12, 13, 6, 2.2, true],
];
const TIP_DROPS: Fleck[] = [
  [4, -4, 11, -12, 3],
  [8, 6, 15, -1, 2],
  [-14, -9, 3, -13, 2.2, true],
];
const BUBBLE = `[data-ui="chat-bubble"]:not([data-plain])`;
const BUBBLES = `[data-ui="chat-message"]:theme ${BUBBLE}`;
const LATEST = `[data-ui="chat-message"]:theme:last-child ${BUBBLE}`;
/** 마지막이 아닌 말풍선. */
const EARLIER = `[data-ui="chat-message"]:theme:not(:last-child) ${BUBBLE}`;

/** 버튼 안의 것은 이름이 따로 없어 아이콘 이름으로 찾는다. */
const SPINNER = `:is([data-ui="spinner"]:theme, [data-ui="button"]:theme svg[data-icon="loader"])`;
/** 도는 방울 넷. 앞의 것이 가장 크고, 따라오는 것일수록 작고 옅다. 스피너가 옆으로 늘어난 자리에서도 퍼지지 않게 크기 이름에서 길이를 얻는다. */
const SPIN = ([[0, 34, 100], [-62, 27, 78], [-113, 20, 56], [-154, 14, 40]] as const).map(([angle, size, strength]) => {
  const turn = (angle * Math.PI) / 180;
  const place = (value: number) => `calc(50% + var(--jelly-spin) * ${+((value * (50 - size / 2)) / 100).toFixed(3)})`;
  const length = `calc(var(--jelly-spin) * ${size / 100})`;
  return `radial-gradient(circle closest-side, color-mix(in srgb, currentColor ${strength}%, #0000) 92%, #0000) ${place(Math.sin(turn))} ${place(-Math.cos(turn))} / ${length} ${length} no-repeat`;
}).join(", ");

export const REVEAL_KEYFRAMES = `
@keyframes jelly-tuck { to { transform: scale(0.3); } }
@keyframes jelly-hop { 0%, 62%, to { translate: 0 0; scale: 1; opacity: 0.45; } 8% { translate: 0 0; scale: 1.3 0.7; opacity: 0.7; } 28% { translate: 0 -0.42em; scale: 0.88 1.14; opacity: 1; } 47% { translate: 0 0; scale: 1.28 0.72; opacity: 0.8; } }`;

export const REVEAL = `
${SPINNER} { --jelly-spin: 1.5rem; flex-shrink: 0; background: ${SPIN}; }
[data-ui="button"]:theme svg[data-icon="loader"] { --jelly-spin: var(--spacing-button-spinner-small); }
${SPINNER}[data-size="small"] { --jelly-spin: 1rem; }
${SPINNER}[data-size="large"] { --jelly-spin: 2rem; }
${SPINNER} > * { display: none; }
[data-ui="typing-dots"]:theme > .ui-typing-dot { background: ${LINE}; }
/* 펼친 내용은 자리를 다 잡은 뒤에도 글자만 조금 더 내려왔다가 돌아온다. 높이는 넘치지 않아 아래가 밀리지 않는다. */
[data-ui="accordion-content"]:theme { --jelly-show: 0; translate: 0 calc(-14px * (1 - var(--jelly-show))); }
[data-expanded] [data-ui="accordion-content"]:theme { --jelly-show: 1; }
[data-ui="accordion"]:theme > [data-ui="accordion-item"]:last-child { border-bottom-color: transparent; }
[data-ui="table"]:theme :is(th, td) { border-left-width: 0; }
/* 표를 담은 상자의 모서리를 둥글려 머리의 바깥 모서리까지 함께 둥글어진다. 여백 없는 카드에서는 카드의 모서리를 따른다. */
:has(> [data-ui="table"]:theme) { border-radius: 14px; }
[data-ui="card"][data-padding="none"]:theme :has(> [data-ui="table"]) { border-radius: calc(var(--radius-surface) - 1px); }
/* 여백 없는 카드에 꽉 찬 목록은 고른 줄이 카드의 모서리를 각지게 덮지 않게 한다. */
[data-ui="card"][data-padding="none"]:not(:has([data-ui="card-header"], [data-ui="card-media"])):theme [data-ui="list"] > :first-child { border-top-left-radius: calc(var(--radius-surface) - 1px); border-top-right-radius: calc(var(--radius-surface) - 1px); }
[data-ui="card"][data-padding="none"]:not(:has([data-ui="card-footer"])):theme [data-ui="list"] > :last-child { border-bottom-left-radius: calc(var(--radius-surface) - 1px); border-bottom-right-radius: calc(var(--radius-surface) - 1px); }
${COPYABLE}:theme { --jelly-pop: 0; }
${COPYABLE}[data-copied]:theme { --jelly-pop: 1; }`;

export const REVEAL_MOTION = `
[data-ui="typing-dots"]:theme > .ui-typing-dot { animation: jelly-hop 1.25s linear infinite; }
[data-ui="accordion-content"]:theme { transition: --jelly-show 160ms ease-out; }
[data-expanded] [data-ui="accordion-content"]:theme { transition: --jelly-show ${SPRING}; }
[data-ui="accordion-trigger"]:theme > svg:last-child { transition: rotate ${SPRING}; }

/* 새로 도착한 말풍선만 말한 쪽 아래 모서리에서 부풀어 나온다. */
[data-ui="chat-message-list"]:theme { ${alsoWatch(LIVE_ANIMATION)} }
[data-ui="chat-bubble"]:theme { position: relative; isolation: isolate; transform-origin: 0 100%; }
[data-ui="chat-bubble"][data-side="sent"]:theme { transform-origin: 100% 100%; }
/* 움직임은 모든 말풍선에 걸어 두어야, 마지막 것을 지웠을 때 앞의 것이 다시 나오지 않는다. 위에 불러온 이전 대화는 다 나온 채로 둔다. */
${arriving([[BUBBLES, `${TIMES.puff}, jelly-pop 680ms linear`]])}
${EARLIER} { animation-delay: -700ms; }
/* 방울은 마지막 말풍선에만 그리고 글자 뒤로 지나간다. 보낸 말풍선의 색은 툴팁과 같다. */
${LATEST} { --jelly-pop: 0; }
${LATEST}::after { z-index: -1; --jelly-b: calc(${eased("var(--jelly-pop)")}); --jelly-tint: ${tint(LINE, 34, GRAY)}; ${flecks(BUBBLE_DROPS, { travel: "var(--jelly-b)", x: "100% - 12px", y: "10px" })} }
${LATEST}[data-side="sent"]::after { --jelly-tint: var(--color-bg-tooltip); ${flecks(BUBBLE_DROPS, { travel: "var(--jelly-b)", x: "12px", y: "10px", direction: "-1" })} }
[data-ui="chat-typing"]:theme { transform-origin: 0 100%; animation: ${TIMES.bubble}; }

/* 사진은 가로세로 비율이 바뀌면 일그러져 보여, 통째로 커지며 지나친다. */
${LIGHTBOX}.ui-motion-pop { animation: ui-rise-in ${SPRING}; }
${LIGHTBOX}.ui-motion-shift { animation: ui-shift-in ${SPRING}; }
[data-ui="info-tooltip-content"]:theme { animation: ${TIMES.puff}, ui-fade-in 70ms ease-out; animation-composition: add, replace; }
[data-ui="info-tooltip-content"]:theme::before, [data-ui="info-tooltip-content"]:theme::after { z-index: -1; --jelly-pop: 0; --jelly-b: calc(${eased("var(--jelly-pop)")}); --jelly-tint: var(--color-bg-tooltip); animation: jelly-pop 680ms 60ms linear; }
[data-ui="info-tooltip-content"]:theme::before { ${flecks(TIP_DROPS.slice(0, 1), { travel: "var(--jelly-b)", x: "12px", y: "12px", direction: "-1" })} }
[data-ui="info-tooltip-content"]:theme::after { ${flecks(TIP_DROPS, { travel: "var(--jelly-b)", x: "100% - 12px", y: "12px" })} }
[data-ui="info-tooltip-content"][data-closing]:theme { animation: jelly-tuck 110ms ease-in forwards, ui-fade-out 110ms ease-in forwards; }
${TIPS}:theme { transition: transform ${SPRING}, background-color 160ms, color 160ms; }
${TIPS}:active:theme { transform: scale(1.12, 0.8); transition: transform ${PRESS}; }

/* 항목은 여는 버튼에서 가까운 것부터 차례로 튀어 오른다. */
${DIAL_ITEM} { animation: ${TIMES.puff}, ui-fade-in 90ms ease-out, ui-rise-in 260ms cubic-bezier(0.2, 0.8, 0.3, 1); animation-delay: calc(var(--motion-delay) * 1.6); animation-fill-mode: backwards; }
[data-ui="speed-dial"]:theme [data-closing] > [role="menuitem"] { animation: ui-rise-out 110ms ease-in forwards; }
[data-ui="speed-dial-action"]:theme { transition: transform ${SPRING}, background-color 160ms; }
:active > [data-ui="speed-dial-action"]:theme { scale: 1; transform: scale(1.1, 0.84); transition: transform ${PRESS}; }
${TRIGGER}:theme { --jelly-tall: 56px; scale: 1; transform: scale(1); transition: transform ${SPRING}, background-color 160ms; }
${TRIGGER}:active:theme { transform: scale(1.08, 0.86); transition: transform ${PRESS}; }
${TRIGGER}:theme > svg { transition: rotate ${SPRING}; }
${TRIGGER}:theme::after { z-index: -1; transition: --jelly-burst 620ms ${FLY}; --jelly-burst: 1; ${flecks(DIAL_DROPS, { travel: "var(--jelly-burst)", x: "50%" })} }
${TRIGGER}:active:theme::after { --jelly-burst: 0; transition: none; }

/* 복사되면 확인 표시가 폴짝 나타나고 곁에서 조금 튄다. */
${COPIED} { animation: ${TIMES.bubble}; }
${COPYABLE}:theme { scale: 1; }
${COPYABLE}[data-copied]:theme { transition: --jelly-pop 700ms linear, color 160ms; }
${COPYABLE}:theme::after { --jelly-b: calc(${eased("var(--jelly-pop)")}); ${flecks(COPY_DROPS, { travel: "var(--jelly-b)", x: "100% - 7px" })} }

/* 누를 수 있는 카드는 버튼보다 훨씬 작게 눌린다. 안에 따로 둔 버튼을 누를 때는 가만히 있는다. */
[data-ui="card"][data-interactive]:theme { transition: scale ${SPRING}, background-color 160ms; }
[data-ui="card"][data-interactive]:has([data-ui="card-title"] > :is(a, button):active):theme { scale: 0.992 0.978; transition: scale ${PRESS}; }`;
