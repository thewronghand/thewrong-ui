import { type ForwardedRef, type RefObject, useEffect, useImperativeHandle, useRef } from "react";

// 포털로 iframe이나 새 창에 그린 버튼은 다른 창의 생성자로 만들어져 instanceof로 가릴 수 없다.
const isMouseEvent = (event: Event): event is MouseEvent => "clientX" in event;
const isElement = (target: EventTarget | null | undefined): target is Element => !!target && "closest" in target;
const canHitTest = (node: Node): node is Document | ShadowRoot => "elementFromPoint" in node;

/** 문서마다 지금 막혀 있는 버튼. 막힌 버튼이 많아도 문서마다 한 번만 듣고 한 번만 잰다. */
const blockedButtons = new WeakMap<Document, Set<HTMLElement>>();
// React는 root에서 들으므로 그보다 바깥인 문서에서 먼저 듣는다.
const TYPES = ["click", "dblclick"];

/** 버튼들이 막히지 않았다면 이 자리를 누른 것을 받았을 버튼. 가려졌거나 잘렸거나 숨은 버튼은 받지 못한다. */
function findReceiver(buttons: HTMLElement[], { clientX: x, clientY: y }: MouseEvent): HTMLElement | undefined {
  // 버튼이 스스로 건 막음만 걷는다. 바깥이나 앱이 정한 pointer-events는 그대로 듣는다.
  for (const button of buttons) button.toggleAttribute("data-hit-test", true);
  const roots = new Set(buttons.map((button) => button.getRootNode()).filter(canHitTest));
  const hits = [...roots].map((root) => root.elementFromPoint(x, y));
  for (const button of buttons) button.toggleAttribute("data-hit-test", false);
  return buttons.find((button) => hits.some((hit) => button.contains(hit)));
}

function stopLeak(this: Document, event: Event) {
  // detail이 0이면 키보드나 코드로 누른 것이라 자리가 없다.
  if (!isMouseEvent(event) || event.detail === 0) return;
  const button = findReceiver([...(blockedButtons.get(this) ?? [])], event);
  // 문서에서 보는 target은 shadow root 안을 가리키지 않는다.
  const [target] = event.composedPath();
  if (!button || !isElement(target)) return;
  // 앱이 포인터를 되살린 버튼은 클릭을 직접 받아 스스로 막는다.
  if (button.contains(target)) return;
  // 꺼진 것을 감싼 Tooltip은 클릭을 받아 이유를 보이고 스스로 멈춘다.
  if (target.closest("[data-off-reason]")?.contains(button)) return;
  event.preventDefault();
  event.stopPropagation();
}

/** 막힌 버튼으로 등록한다. 반환한 함수로 되돌린다. */
function watch(button: HTMLElement): () => void {
  const { ownerDocument } = button;
  const buttons = blockedButtons.get(ownerDocument) ?? new Set();
  blockedButtons.set(ownerDocument, buttons.add(button));
  // 같은 함수를 여러 번 더해도 한 번만 듣는다.
  for (const type of TYPES) ownerDocument.addEventListener(type, stopLeak, true);
  return () => {
    buttons.delete(button);
    if (buttons.size === 0) for (const type of TYPES) ownerDocument.removeEventListener(type, stopLeak, true);
  };
}

/**
 * 막힌 버튼을 누른 클릭이 바깥 요소로 새지 않게 한다. 막힌 버튼은 `pointer-events: none`이라 클릭을 밑에 있는 요소가 대신 받는다.
 *
 * 버튼이 눌림을 직접 받게 하면 올림 모양, 링크의 오른쪽 클릭 메뉴, 트리거로 준 `Menu`까지 모두 살아나 하나씩 다시 막아야 한다.
 * 그래서 버튼은 그대로 두고, 버튼이 받았을 클릭만 밑의 요소에 닿기 전에 멈춘다.
 *
 * 반환한 ref를 버튼에 건다. 받은 ref에도 같은 요소를 넘긴다.
 */
export function useClickLeak<E extends HTMLElement>(isLeaky: boolean, forwardedRef: ForwardedRef<E>): RefObject<E | null> {
  const elementRef = useRef<E>(null);
  useImperativeHandle<E | null, E | null>(forwardedRef, () => elementRef.current, []);

  useEffect(() => {
    if (!isLeaky) return;
    let isActive = true;
    let unwatch: (() => void) | undefined;
    // 바깥의 effect가 포털을 새 창에 붙이면 문서가 바뀐다. 안쪽 effect가 먼저 돌아 그 뒤로 미룬다.
    queueMicrotask(() => {
      if (isActive && elementRef.current) unwatch = watch(elementRef.current);
    });
    return () => {
      isActive = false;
      unwatch?.();
    };
  }, [isLeaky]);

  return elementRef;
}
