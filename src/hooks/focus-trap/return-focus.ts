import { isInFloatingLayer } from "./floating-layers";
import { focusOrHold, getFocusedElement, moveFocus } from "./focus-element";
import { getTabbableElements } from "./tabbable";

/** 닫힌 컨테이너와 그 열기 직전 요소. */
const closedContainers = new WeakMap<HTMLElement, HTMLElement | null>();

export function markOpened(container: HTMLElement) {
  closedContainers.delete(container);
}

export function markClosed(container: HTMLElement, opener: HTMLElement | null) {
  closedContainers.set(container, opener);
}

/** 요소를 품은 채 닫혀 포커스를 받지 못하는 컨테이너. 닫은 뒤에도 화면에서 계속 쓰는 컨테이너는 치지 않는다. */
function findClosedContainer(element: Element | null): HTMLElement | null {
  for (let node = element; node instanceof HTMLElement; node = node.parentElement) {
    if (closedContainers.has(node) && (!node.isConnected || node.closest("[inert]"))) return node;
  }
  return null;
}

/** 돌아갈 요소가 닫힌 컨테이너 안이면 그 컨테이너를 열기 직전 요소로 거슬러 올라간다. */
function resolveReturnTarget(target: HTMLElement | null): HTMLElement | null {
  const seen = new Set<HTMLElement>();
  let element = target;
  for (;;) {
    const closed = findClosedContainer(element);
    if (!closed || seen.has(closed)) return element;
    seen.add(closed);
    element = closedContainers.get(closed) ?? null;
  }
}

/** 컨테이너·부유 레이어 밖의 살아 있는 요소에 포커스가 있는지. 함께 닫힌 컨테이너에 남은 포커스는 곧 사라진다. */
function isFocusElsewhere(container: HTMLElement | null): boolean {
  const focused = getFocusedElement();
  return (
    !!focused &&
    !container?.contains(focused) &&
    !isInFloatingLayer(focused) &&
    !findClosedContainer(focused)
  );
}

interface ReturnFocusOptions {
  container: HTMLElement | null;
  parentDialog: HTMLElement | null;
  /** 열기 직전 요소. */
  opener: HTMLElement | null;
  /** 그 요소로 돌아가지 못했을 때 포커스할 요소. */
  fallback?: () => HTMLElement | null;
}

/** 닫히는 컨테이너의 포커스를 열기 직전 요소로 돌려준다. 그 요소가 부모 dialog 밖이면 부모의 첫 정지점으로 간다. */
export function returnFocus({ container, parentDialog, opener, fallback }: ReturnFocusOptions) {
  if (isFocusElsewhere(container)) return;
  const target = resolveReturnTarget(opener);
  if (parentDialog?.isConnected && (!target?.isConnected || !parentDialog.contains(target))) {
    const first = getTabbableElements(parentDialog).find((element) => !container?.contains(element));
    moveFocus(first ?? parentDialog);
  } else if (target?.isConnected) {
    focusOrHold(target);
  }
  const focused = getFocusedElement();
  if (focused && !container?.contains(focused)) return;
  const spare = fallback?.();
  if (spare) moveFocus(spare);
}
