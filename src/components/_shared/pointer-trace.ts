/**
 * 커서와 누른 자리를 테마에 알린다. 테마가 `--motion-track`을 켜고 `--track-pointer: 1`로 고른 요소에만 적는다.
 * 그 안에 따로 눌리는 것이 있으면 `--track-pointer: -1`을 적어, 그것을 눌렀을 때 바깥까지 반응하지 않게 한다.
 *
 * - `--pointer-x`, `--pointer-y`(px): 커서의 자리. 떠난 뒤에는 마지막 자리로 남는다.
 * - `--press-x`, `--press-y`(px): 마지막에 누른 자리. 키보드로 누르면 가운데다.
 * - `data-press`: 누를 때마다 `a`와 `b`가 번갈아 붙어, 짧게 눌러도 애니메이션을 처음부터 끝까지 다시 시작할 수 있다.
 *
 * 고를 요소는 테마가 정하므로 컴포넌트마다 듣지 않고 문서에서 한 번만 듣는다.
 */

type Trace = "pointer" | "press";

let isWatching = false;
let hovered: HTMLElement | null = null;
let pressed: HTMLElement | null = null;
let lastPointerDown = -Infinity;

const read = (element: Element, name: string) => getComputedStyle(element).getPropertyValue(name).trim();

/** 이름표가 붙은 요소와, 이름표 없이 그 바로 안에서 칸을 나누는 요소. */
const PARTS = "[data-ui], [data-ui] > *";

/** 가장 가까운 고른 요소. 켜지 않은 테마에서는 값 하나만 읽고 끝난다. */
function findTarget({ target }: Event): HTMLElement | null {
  if (!(target instanceof Element) || !(parseFloat(read(target, "--motion-track")) > 0)) return null;
  for (let element = target.closest<HTMLElement>(PARTS); element; element = element.parentElement?.closest<HTMLElement>(PARTS) ?? null) {
    const choice = read(element, "--track-pointer");
    if (choice === "1") return element;
    if (choice === "-1") return null;
  }
  return null;
}

function mark(element: HTMLElement, name: Trace, clientX: number, clientY: number) {
  const { left, top } = element.getBoundingClientRect();
  element.style.setProperty(`--${name}-x`, `${clientX - left}px`);
  element.style.setProperty(`--${name}-y`, `${clientY - top}px`);
}

function press(element: HTMLElement, clientX: number, clientY: number) {
  mark(element, "press", clientX, clientY);
  element.dataset.press = element.dataset.press === "a" ? "b" : "a";
}

const handleMove = (event: PointerEvent) => {
  if (hovered) mark(hovered, "pointer", event.clientX, event.clientY);
};

const handleOver = (event: PointerEvent) => {
  const next = findTarget(event);
  if (next && next !== hovered) mark(next, "pointer", event.clientX, event.clientY);
  if (next && !hovered) document.addEventListener("pointermove", handleMove, { passive: true });
  if (!next && hovered) document.removeEventListener("pointermove", handleMove);
  hovered = next;
};

const handleDown = (event: PointerEvent) => {
  lastPointerDown = event.timeStamp;
  pressed = event.button === 0 && event.isPrimary ? findTarget(event) : null;
  if (pressed) press(pressed, event.clientX, event.clientY);
};

/** 손가락으로 스크롤을 시작하면 브라우저가 누르기를 거둔다. */
const handleCancel = () => {
  delete pressed?.dataset.press;
  pressed = null;
};

/** Enter와 Space로 누르면 `detail`이 0이다. 라벨이 대신 누른 클릭도 0이므로 방금 포인터로 누른 것은 뺀다. */
const handleClick = (event: MouseEvent) => {
  if (event.detail !== 0 || event.timeStamp - lastPointerDown < 500) return;
  const element = findTarget(event);
  if (!element) return;
  const { left, top, width, height } = element.getBoundingClientRect();
  press(element, left + width / 2, top + height / 2);
};

/** 이름표를 처음 그릴 때 한 번만 듣기 시작한다. */
export function watchPointer() {
  if (isWatching || typeof document === "undefined") return;
  isWatching = true;
  // 컴포넌트가 전파를 멈춰도 자리를 알 수 있게 내려가는 단계에서 듣는다.
  const options = { capture: true, passive: true };
  document.addEventListener("pointerover", handleOver, options);
  document.addEventListener("pointerdown", handleDown, options);
  document.addEventListener("pointercancel", handleCancel, options);
  document.addEventListener("click", handleClick, options);
}
