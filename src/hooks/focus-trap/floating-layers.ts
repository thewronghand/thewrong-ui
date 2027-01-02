import { getTabbableElements } from "./tabbable";
import type { TrapRange } from "./trap-range";

export const MODAL_DIALOG = '[role="dialog"][aria-modal="true"]';
export const FLOATING_PORTAL = "[data-floating-ui-portal]";
const MARKED_LAYER = "[data-focus-trap-layer]";
const FOCUS_GUARD = "[data-floating-ui-focus-guard]";
const ACTION_TOAST = "[data-ui-action-toast]";

/** `role="dialog"`와 `aria-modal="true"`가 붙은 포털은 자기 트랩을 가진 별도 모달이므로 편입하지 않는다. */
const isPartOfModal = (layer: HTMLElement) =>
  !!layer.closest(MODAL_DIALOG) || !!layer.querySelector(MODAL_DIALOG);

/** `root` 안에서 `aria-controls`로 포털을 연 요소와 그 포털. 컨테이너에서는 트랩 범위 안의 것만 센다. */
function getPortalControls(root: HTMLElement, range: TrapRange) {
  return Array.from(root.querySelectorAll<HTMLElement>("[aria-controls]"))
    .filter((control) => root !== range.root || range.includes(control))
    .flatMap((control) =>
      (control.getAttribute("aria-controls") ?? "").split(/\s+/).flatMap((id) => {
        const portal = document.getElementById(id)?.closest<HTMLElement>(FLOATING_PORTAL);
        return portal ? [{ control, portal }] : [];
      }),
    );
}

/** 트랩에 편입할 부유 레이어를 DOM 순서로 돌려준다. */
export function getFloatingLayers(range: TrapRange): HTMLElement[] {
  const layers = Array.from(document.querySelectorAll<HTMLElement>(MARKED_LAYER)).filter(
    (layer) => !isPartOfModal(layer),
  );
  // 트리거의 aria-controls로 현재 시트에서 연 포털만 연결한다. 찾은 포털 안에서 연 포털도 이어서 찾는다.
  const roots = [range.root, ...layers];
  for (const root of roots) {
    for (const { portal } of getPortalControls(root, range)) {
      if (layers.includes(portal) || isPartOfModal(portal)) continue;
      layers.push(portal);
      roots.push(portal);
    }
  }
  return layers.sort((a, b) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  );
}

/** 레이어를 연 요소. 그 자신이 Tab 정지점이 아니면 안의 첫 정지점이다. */
export function getLayerTrigger(range: TrapRange, layer: HTMLElement): HTMLElement | null {
  for (const root of [range.root, ...getFloatingLayers(range)]) {
    const control = getPortalControls(root, range).find(({ portal }) => portal === layer)?.control;
    if (control) return control.tabIndex >= 0 ? control : getTabbableElements(control)[0] ?? null;
  }
  return null;
}

export const isInActionToast = (element: Element) => !!element.closest(ACTION_TOAST);

export function isInFloatingLayer(element: Element): boolean {
  const portal = element.closest(`${FLOATING_PORTAL}, ${MARKED_LAYER}`);
  return isInActionToast(element) || (!!portal && !element.closest(MODAL_DIALOG));
}

/** floating-ui가 포커스를 관리하는 레이어인지. 드나드는 길을 레이어의 가드가 정한다. */
export const hasFocusGuard = (layer: HTMLElement) => !!layer.querySelector(FOCUS_GUARD);

export const isFocusGuard = (element: Element | null | undefined): element is HTMLElement =>
  element instanceof HTMLElement && element.matches(FOCUS_GUARD);
