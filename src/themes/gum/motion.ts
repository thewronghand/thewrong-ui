import { EDGE, INK, PRIMARY, RED, TEAL, YELLOW } from "./colors";

/** 떠오르고 붙고 펼쳐지는 움직임. 크기와 시간은 gumroad.com에서 잰 값이다. */

export const ui = (...names: string[]) => (names.length === 1 ? `[data-ui="${names[0]}"]` : `:is(${names.map((name) => `[data-ui="${name}"]`).join(", ")})`);
export const EASE = "cubic-bezier(0.4, 0, 0.2, 1)";
export const time = (ms: number) => `calc(${ms}ms * var(--motion-scale))`;
export const PRESS = `transition-duration: ${time(60)};`;
export const transition = (properties: string[], ms = 150) => `transition: ${properties.map((property) => `${property} ${time(ms)} ${EASE}`).join(", ")};`;
export const MOVE = transition(["transform", "box-shadow", "background-color", "border-color"]);

/** 셋은 크게 풀고 왼쪽 아래만 각지게 둔 모서리. */
export const LOOSE_CORNERS = "24px 24px 24px 4px";
export const raised = (px: number, color = INK) => `${px}px ${px}px 0 0 ${color}`;
/** 그림자가 없을 때도 같은 모양의 값을 두어야 이어서 움직인다. */
export const flat = (color = INK) => raised(0, color);

/** 포커스 링도 box-shadow라, 그림자 자리의 변수만 바꾼다. */
export const shade = (value: string) => `--tw-shadow: ${value};`;
/**
 * 떠오른 모습. `translate`와 `position`은 앱이나 컴포넌트가 자리를 잡는 데 쓰므로 건드리지 않는다.
 * 누르는 동안의 0도 남겨 둔다. 지우면 뒤에 깐 넓이가 다른 상자를 기준으로 잡는다.
 */
export const lift = (px: number, shadow = raised(px)) => `transform: translate(${-px}px, ${-px}px); ${shade(shadow)}`;
export const FLAT = lift(0);

/** 큰 주 버튼 뒤에 겹쳐 있다가 펼쳐지는 노랑과 빨강. */
export const fan = (px: number) => [YELLOW, RED].map((color, index) => {
  const at = `${px * (index + 1)}px ${px * (index + 1)}px 0`;
  return `${at} -1px ${color}, ${at} 0 ${EDGE}`;
}).join(", ");

const SHEETS = [PRIMARY, YELLOW, TEAL];
/** 앞에서부터 세 장. 0이면 겹친 것, 1이면 펼친 것이다. */
const deck = ([front, ...behind]: string[], spread: 0 | 1) => {
  const sheets = behind.map((color, index) => {
    const at = `calc(var(--gum-fan) * ${(index + 1) * spread})`;
    return `${at} ${at} 0 -1px ${color}, ${at} ${at} 0 0 ${EDGE}`;
  });
  return `translate: calc(var(--gum-fan) * ${-spread}) calc(var(--gum-fan) * ${-spread}); background: ${front}; box-shadow: ${sheets.join(", ")};`;
};
export const SPREAD_DECK = deck(SHEETS, 1);
/** 겹칠 때마다 맨 앞 장이 맨 뒤로 간다. 겹친 채 바꾸므로 바뀌는 것이 보이지 않는다. */
const DECK = SHEETS.map((_, turn) => {
  const sheets = SHEETS.map((__, index) => SHEETS[(turn + index) % SHEETS.length]!);
  const at = (part: number) => `${(((turn + part) / SHEETS.length) * 100).toFixed(2)}%`;
  return `${at(0)}, ${at(0.12)} { ${deck(sheets, 0)} animation-timing-function: ${EASE}; } ${at(0.42)}, ${at(0.62)} { ${deck(sheets, 1)} animation-timing-function: ${EASE}; } ${at(0.92)}, ${at(0.999)} { ${deck(sheets, 0)} }`;
}).join(" ");

/**
 * Modal은 가운데를 잡는 `transform`과 `opacity`를 motion이 인라인으로 적으며 움직인다. 애니메이션은 인라인보다 세므로 그동안 제자리에 붙잡아 둔다.
 * motion의 0.25초보다 길어야 끝날 때 튀지 않는다.
 */
const CENTERED = "transform: translate(-50%, -50%); opacity: 1;";
const LOW = (px: number, color = INK) => `translate: ${px}px ${px}px; box-shadow: ${flat(color)};`;
const HIGH = (px: number, color = INK) => `translate: 0 0; box-shadow: ${raised(px, color)};`;

export const KEYFRAMES = `
@keyframes gum-deck { ${DECK} }
@keyframes gum-land { from { transform: translate(-4px, -4px); box-shadow: ${raised(4)}; } }
@keyframes gum-drop { from { transform: translate(-6px, -6px); box-shadow: ${raised(6)}; } }
@keyframes gum-up { from { ${LOW(4)} } }
@keyframes gum-down { to { ${LOW(4)} opacity: 0; } }
@keyframes gum-pop-up { from { transform: none; ${LOW(4)} } to { transform: none; } }
@keyframes gum-pop-down { from { transform: none; } to { transform: none; ${LOW(4)} } }
@keyframes gum-modal-open { from { ${CENTERED} ${LOW(8, PRIMARY)} } 77%, to { ${CENTERED} ${HIGH(8, PRIMARY)} } }
@keyframes gum-modal-shut { from { ${CENTERED} ${HIGH(8, PRIMARY)} } 70% { ${CENTERED} ${LOW(8, PRIMARY)} } to { transform: translate(-50%, -50%); opacity: 0; ${LOW(8, PRIMARY)} } }
@keyframes gum-palette-open { from { ${LOW(8, PRIMARY)} } }
@keyframes gum-palette-shut { 70% { opacity: 1; ${LOW(8, PRIMARY)} } to { opacity: 0; ${LOW(8, PRIMARY)} } }
@keyframes gum-tip { from { translate: 0 4px; opacity: 0; } }
@keyframes gum-toast { from { translate: 0 calc(100% + 100px); } }
@keyframes gum-toast-out { to { translate: 0 calc(100% + 100px); } }`;
