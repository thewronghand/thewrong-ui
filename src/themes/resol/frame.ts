import { t, ui } from "./grain";
import { FACES } from "./light";

/**
 * 네 귀퉁이에 손잡이가 달린 틀. 화면에 하나뿐이라 커서나 초점이 옮겨 가면 그 요소로 날아간다. 자리는 CSS 앵커로 잡는다.
 *
 * - 나는 틀은 `body::after`, 모달의 틀은 `html::after`다. 앵커는 문서에서 앞에 있어야 잡히므로 모달보다 앞인 `body::before`에는 그릴 수 없다. 테마가 페이지 전체에 걸렸을 때만 있다.
 * - 틀의 선은 요소가 두르는 제 선과 같은 자리에 겹친다. 커서와 초점이 다른 요소에 있으면 틀은 커서를 따르고, 초점은 제 선으로 남는다.
 * - 글자색으로 채운 면(보낸 말풍선, 토스트)과 페이지와 밝기가 반대인 구역 안에서는 틀의 색이 묻히므로 날지 않고, 요소가 그 자리에 맞춘 제 선을 두른다.
 * - 화면의 일부만 감싼 `ThemeScope`와 앵커를 모르는 브라우저에서는 요소가 제 선을 두르고, 초점은 라이브러리의 링이 알린다.
 */

const LINE = "linear-gradient(var(--resol-line) 0 0)";
const HANDLES = ["0 0", "100% 0", "0 100%", "100% 100%"].map((spot) => `${LINE} ${spot} / 7px 7px no-repeat`);
const EDGES = ["0 3px / 100% 1.5px", "0 calc(100% - 3px) / 100% 1.5px", "3px 0 / 1.5px 100%", "calc(100% - 3px) 0 / 1.5px 100%"].map((edge) => `${LINE} ${edge} no-repeat`);
/** 상자는 손잡이의 바깥 끝까지다. */
const FRAME = `content: ""; pointer-events: none; box-sizing: border-box; background: ${[...HANDLES, ...EDGES].join(", ")};`;

/** 앵커에서 `gap`만큼 떨어진 자리. */
const around = (gap: string) => `left: calc(anchor(left) - ${gap}); top: calc(anchor(top) - ${gap}); width: calc(anchor-size(width) + 2 * ${gap}); height: calc(anchor-size(height) + 2 * ${gap});`;
/** 앵커 안쪽으로 접힌 자리. 앵커가 없으면 크기가 0이라 보이지 않는다. */
const FOLDED = (() => {
  const [x, y] = ["var(--resol-edge-x)", "var(--resol-edge-y)"], [width, height] = ["anchor-size(width, -9999px)", "anchor-size(height, -9999px)"];
  return `left: calc(anchor(left, 0px) - 3px + ${x} * ${width}); top: calc(anchor(top, 0px) - 3px + ${y} * ${height}); width: calc((1 - 2 * ${x}) * ${width} + 6px); height: calc((1 - 2 * ${y}) * ${height} + 6px);`;
})();
/** 나는 틀의 선과 겹치는 제 선. 누르는 동안에는 함께 좁아진다. */
const OWN = "outline-offset: 2.5px;";
const SIDES = ["left", "top", "width", "height"];
const FLIGHT = `${t(210)} cubic-bezier(.3,.8,.3,1)`;
const SHOWN = `opacity: 1; ${around("var(--resol-gap)")} transition: ${SIDES.map((side) => `${side} ${FLIGHT}`).join(", ")}, opacity ${t(60)};`;

const CARD_FOCUS = `${ui("card")}[data-interactive]:has(${ui("card-title")} :focus-visible)`;
/** 초점은 숨은 input에 가므로 눈에 보이는 짝에 씌운다. 이름표가 테두리에 끼는 칸은 틀이 이름표를 가르므로 제 테두리로만 알린다. */
const FOCUSED = [
  `${ui("button", "icon-button", "toggle-button", "tabs-tab", "picker-navigation", "picker-day", "picker-month", "drawer-close", "bottom-sheet-close", "modal-close", "accordion-trigger", "side-nav-item", "speed-dial-trigger")}:focus-visible`,
  `${ui("input", "textarea", "select", "number-input", "time-input")}:not([data-floating-label]):is(:focus, :focus-within)`,
  `${ui("date-input")}:not(:has(> [data-ui="date-input-label"])):focus-within`,
  `input:focus-visible + ${ui("segmented-control-option", "checkbox", "checkbox-group-box", "table-checkbox", "switch")}`,
  `input:focus-visible + ${ui("radio")} ${ui("radio-indicator")}`,
  `[role="menuitem"]:focus-visible > ${ui("speed-dial-action")}`,
  CARD_FOCUS,
];
/**
 * 한 덩어리로 적는다. `:has()`에 넣는 목록은 하나마다 페이지 전체를 훑고, 안에 `:not()`이나 `*`가 있으면 상관없는 요소가 바뀔 때마다 다시 훑는다.
 * 꺼진 버튼에는 앵커가 없어 틀이 저절로 보이지 않는다.
 */
const HOTS = `:is([data-ui="button"], [data-ui="icon-button"], [data-ui="toggle-button"], [data-ui="picker-navigation"], [data-ui="speed-dial-trigger"], [data-ui="speed-dial-action"], [data-ui="card"][data-interactive])`;
const HOT = `${HOTS}:not(:disabled, [aria-disabled="true"], [data-pending], [data-loading], [data-appearance="link"], :disabled > *):hover`;
/** 페이지와 밝기가 반대인 구역의 안쪽. */
const OTHER_MODE = ":where(html:not(.dark) > body:not(.dark)) .dark *, :where(html.dark > body, body.dark) .light *";
/** 나는 틀이 잡는 곳. 틀은 페이지의 색 하나로 그리므로, 테마가 페이지 전체에 걸린 곳의 안쪽에서 선의 색이 페이지와 다른 자리를 뺀다. */
const WHOLE = `:where(body:theme *):where(:not(${FACES} *, ${OTHER_MODE}))`;
const MODAL = ui("modal");
const TOASTER = ".ui-toaster:theme > div";

export const FRAMES = `
/* 카드는 넘친 것을 자르므로 안쪽의 제목이 그리는 링이 보이지 않는다. */
${CARD_FOCUS}:theme { outline: 2px solid var(--resol-line); outline-offset: 3px; }
@media (hover: hover) {
  ${HOT}:theme { outline: 1.5px solid var(--resol-line); outline-offset: 3px; }
  ${HOT}:active:theme { outline-offset: 0; }
}
@supports (anchor-name: --a) and (transition-behavior: allow-discrete) {
  ${FOCUSED.map((one) => `${one}${WHOLE}:theme`).join(", ")} { anchor-name: --resol-focus; --tw-ring-shadow: 0 0 #0000 !important; --tw-ring-offset-shadow: 0 0 #0000 !important; outline: 1.5px solid var(--resol-line) !important; ${OWN} }
  /*
   * 평소에는 감춰 둔 채 자리가 auto다. auto에서는 전환이 일어나지 않아 날지 않고 제자리에서 나타난다. 떠난 뒤에는 있던 자리를 잠깐 붙잡는다.
   * display: none으로 감추면 안 된다. 브라우저가 없는 가상 요소를 화면이 바뀔 때마다 다시 찾느라 :has()로 페이지 전체를 훑는다.
   */
  body:theme::after { ${FRAME} position: fixed; z-index: 9999; position-anchor: --resol-focus; --resol-gap: 7px; ${SIDES.map((side) => `${side}: auto;`).join(" ")} opacity: 0; transition: ${SIDES.map((side) => `${side} 0s ${t(260)} allow-discrete`).join(", ")}, opacity ${t(110)} ${t(90)}; }
  /* 조건은 html에 둔다. body:has(...)::after로 적으면 body에 걸린 페이지 스크롤바의 조각을 그릴 때마다 :has()까지 따져 장면마다 훑는다. */
  html:has(:focus-visible) > body:theme::after { ${SHOWN} }
  /* 터치에서는 누른 버튼이 :hover로 남으므로 초점만 본다. */
  @media (hover: hover) {
    ${HOT}${WHOLE}:theme { anchor-name: --resol-hot; ${OWN} }
    ${HOT}:active${WHOLE}:theme { outline-offset: -1.5px; }
    html:has(${HOTS}:hover) > body:theme::after { position-anchor: --resol-hot; ${SHOWN} }
    html:has(${HOTS}:active) > body:theme::after { --resol-gap: 3px; }
  }

  /*
   * 모달은 옮겨 놓은 값(transform)이 앵커에 닿지 않아, 앵커에서는 크기만 받고 자리는 모달처럼 화면 가운데로 잡는다.
   * 모달의 자리를 inset과 place-self로 바꾸면 안 된다. WebKit이 높이를 정해진 것으로 보아 본문이 0으로 접힌다.
   * 앵커는 모달이 여닫히는 동안에만 있는 ::before다. 모달과 함께 접히고 펴지므로, 모달이 겹쳐 있어도 지금 여닫는 것에만 틀이 생긴다. 없는 동안에는 화면 밖에 둔다.
   */
  ${MODAL}${WHOLE}:theme::before { content: ""; position: absolute; pointer-events: none; animation: resol-edge-box ${t(330)} linear; }
  ${MODAL}[data-closing]${WHOLE}:theme::before { animation: resol-edge-box-out ${t(240)} cubic-bezier(.5,0,.8,.5) forwards; }
  html:theme::after { ${FRAME} position: fixed; z-index: 9998; position-anchor: --resol-modal; left: calc(50% + min(0px, anchor(left, -9999px))); top: 50%; translate: -50% -50%; width: calc(anchor-size(width, -9999px) + 6px); height: calc(anchor-size(height, -9999px) + 6px); }
  /*
   * 다 펴진 틀을 옅게 지운다. 모달 위에 모달을 열 때도 처음부터 돌도록 이름을 번갈아 쓴다. 앵커가 없는 동안에는 다시 돌아도 보이지 않는다.
   * 모달을 찾는 :has() 안에 :theme을 적으면, 테마를 쓰지 않는 화면에서도 요소가 하나 바뀔 때마다 페이지 전체를 훑는다.
   */
  html:theme:has(${MODAL})::after { animation: resol-edge-fade ${t(330)} linear; }
  html:theme:has(${MODAL} ~ ${MODAL}, [data-theme] ~ [data-theme] > ${MODAL})::after { animation-name: resol-edge-fade-again; }
  html:theme:has(${MODAL}[data-closing])::after { animation: none; }
  ${TOASTER} { anchor-scope: --resol-toast; }
  .ui-toast:theme { anchor-name: --resol-toast; }
  ${TOASTER}:has(.ui-toast)::after { ${FRAME} position: absolute; position-anchor: --resol-toast; ${FOLDED} opacity: 0; animation: resol-edge ${t(330)} linear; }
  ${TOASTER}:has(.ui-toast[data-closing])::after { animation: resol-edge-out ${t(240)} cubic-bezier(.5,0,.8,.5) forwards; }
}`;

/** 창이 드러나는 만큼(resol-wide)과 같은 비율로 펼쳐진다. */
export const FRAME_KEYFRAMES = `
@keyframes resol-edge { from { --resol-edge-x: .38; --resol-edge-y: .3; opacity: 1; animation-timing-function: cubic-bezier(.2,.7,.3,1); } 57.6% { --resol-edge-x: 0; --resol-edge-y: 0; opacity: 1; } 76% { opacity: 1; } to { --resol-edge-x: 0; --resol-edge-y: 0; opacity: 0; } }
@keyframes resol-edge-box { from { inset: 30% 38%; anchor-name: --resol-modal; animation-timing-function: cubic-bezier(.2,.7,.3,1); } 57.6%, 97% { inset: 0; anchor-name: --resol-modal; } to { inset: 0; anchor-name: none; } }
${["", "-again"].map((name) => `@keyframes resol-edge-fade${name} { from, 76% { opacity: 1; } to { opacity: 0; } }`).join("\n")}
@keyframes resol-edge-box-out { from { inset: 0; anchor-name: --resol-modal; } 99% { inset: 34% 42%; anchor-name: --resol-modal; } to { inset: 34% 42%; anchor-name: none; } }
@keyframes resol-edge-out { from { --resol-edge-x: 0; --resol-edge-y: 0; opacity: 1; } 99% { --resol-edge-x: .42; --resol-edge-y: .34; opacity: 1; } to { --resol-edge-x: .42; --resol-edge-y: .34; opacity: 0; } }`;
