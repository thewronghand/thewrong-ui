import { MODAL_DIALOG } from "./floating-layers";

/** Tab이 도는 범위. 컨테이너, 또는 부모 시트에서 서브뷰가 덮지 않은 영역까지다. */
export interface TrapRange {
  /** 범위를 품은 요소. 범위 밖 요소도 들어 있을 수 있다. */
  root: HTMLElement;
  includes: (element: Element) => boolean;
}

/** 컨테이너를 감싼 부모 dialog. */
export function getParentDialog(container: HTMLElement | null): HTMLElement | null {
  return container?.parentElement?.closest<HTMLElement>(MODAL_DIALOG) ?? null;
}

/** `cover`가 부모 시트에서 덮는 영역. */
function getCoveredArea(parentDialog: HTMLElement, cover: HTMLElement): HTMLElement | null {
  const { offsetParent } = cover;
  return offsetParent instanceof HTMLElement && parentDialog.contains(offsetParent)
    ? offsetParent
    : cover.parentElement;
}

/** 지금의 범위를 돌려주는 함수를 만든다. 열려 있는 동안 배치가 바뀔 수 있어 쓸 때마다 다시 읽는다. */
export function createRangeReader(
  container: HTMLElement,
  cover: HTMLElement | null | undefined,
): () => TrapRange {
  const parentDialog = getParentDialog(container);
  return () => {
    const covered =
      cover && parentDialog?.isConnected && parentDialog.contains(cover)
        ? getCoveredArea(parentDialog, cover)
        : null;
    if (!parentDialog || !covered) {
      return { root: container, includes: (element) => container.contains(element) };
    }
    return {
      root: parentDialog,
      includes: (element) =>
        container.contains(element) ||
        (parentDialog.contains(element) && !covered.contains(element)),
    };
  };
}
