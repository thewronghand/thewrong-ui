import { getFloatingLayers, getLayerTrigger, hasFocusGuard, isFocusGuard } from "./floating-layers";
import { getTabbableElements } from "./tabbable";
import type { TrapRange } from "./trap-range";

const PICKER_PANEL = "[data-picker-panel]";

/**
 * Tab 한 번에 할 일. 요소들이면 브라우저의 이동을 막고 차례로 포커스하고, `"browser"`면 브라우저에 맡긴다.
 * 막기만 하고 옮기지 않는 결과는 없다.
 */
export type TabMove = [HTMLElement, ...HTMLElement[]] | "browser";

interface TabPress {
  range: TrapRange;
  active: Element | null;
  backward: boolean;
}

/** Tab 고리. 범위의 정지점 뒤에 가드 없는 편입 레이어를 묶음째 잇는다. */
function getTabRing(range: TrapRange) {
  const rootStops = getTabbableElements(range.root);
  const rangeStops = rootStops.filter(range.includes);
  const layers = getFloatingLayers(range);
  const groups = [rangeStops];
  const seen = new Set(rangeStops);
  for (const layer of layers) {
    if (hasFocusGuard(layer)) continue;
    const stops = getTabbableElements(layer, true).filter((element) => !seen.has(element));
    stops.forEach((element) => seen.add(element));
    groups.push(stops);
  }
  return { rootStops, rangeStops, layers, groups, ring: groups.flat() };
}

type TabRing = ReturnType<typeof getTabRing>;

/** 고리에서 `reference` 다음(backward면 이전) DOM 위치의 요소. 그 방향에 없으면 처음·끝으로 감는다. */
function stepFrom(ring: HTMLElement[], reference: Node, backward: boolean): HTMLElement | undefined {
  const bit = backward
    ? Node.DOCUMENT_POSITION_PRECEDING
    : Node.DOCUMENT_POSITION_FOLLOWING;
  const ordered = backward ? [...ring].reverse() : ring;
  return (
    ordered.find(
      (element) => element !== reference && !!(reference.compareDocumentPosition(element) & bit),
    ) ?? ordered[0]
  );
}

/** 고리 밖 `reference`에서 `backward` 방향으로 처음 만나는 정지점. */
export function getStopFrom(range: TrapRange, reference: Node, backward: boolean) {
  return stepFrom(getTabRing(range).ring, reference, backward);
}

/** 고리의 처음, `backward`면 끝. */
export function getRingEnd(range: TrapRange, backward: boolean): HTMLElement | undefined {
  const { ring } = getTabRing(range);
  return backward ? ring[ring.length - 1] : ring[0];
}

/** 가드가 있는 레이어 안에서는 가드에 맡긴다. 마지막 피커 트리거 뒤에 다음 필드가 없을 때만 고리 처음으로 옮긴다. */
function moveInGuardedLayer({ range, active, backward }: TabPress, layer: HTMLElement, ring: HTMLElement[]): TabMove {
  const insideGuard = active?.closest(PICKER_PANEL)?.nextElementSibling;
  const layerStops = getTabbableElements(layer, true);
  const leavesLastPicker =
    !backward &&
    ring.length > 0 &&
    active === layerStops[layerStops.length - 1] &&
    getLayerTrigger(range, layer) === ring[ring.length - 1];
  // 가드 체인의 닫기 처리를 마친 뒤 고리 처음으로 옮긴다.
  return leavesLastPicker && isFocusGuard(insideGuard) ? [insideGuard, ring[0]] : "browser";
}

/**
 * 마지막 트리거가 연 레이어의 포털 가드. 고리에서 제외되지만 그 가드로 패널에 드나들어야 한다.
 * 경계에서 트랩이 곧장 처음/끝으로 감으면 floating-ui가 패널을 순회할 기회를 잃는다.
 */
function getGuardAtRingEdge({ range, active, backward }: TabPress, { layers, ring }: TabRing): HTMLElement | null {
  const last = ring[ring.length - 1];
  if (!last || active !== (backward ? ring[0] : last)) return null;
  const layer = layers.find((item) => hasFocusGuard(item) && getLayerTrigger(range, item) === last);
  const owner = layer?.id
    ? range.root.querySelector(`[aria-owns="${CSS.escape(layer.id)}"]`)
    : null;
  const guard = backward ? owner?.nextElementSibling : owner?.previousElementSibling;
  return isFocusGuard(guard) ? guard : null;
}

/** 덮인 영역이 고리 중간에 끼면 브라우저 기본 이동이 그리로 가므로 건너뛸 다음 범위 요소. */
function getStopPastCovered({ range, active, backward }: TabPress, { rootStops, rangeStops }: TabRing): HTMLElement | null {
  if (!(active instanceof HTMLElement)) return null;
  const step = backward ? -1 : 1;
  const index = rangeStops.indexOf(active);
  if (index < 0) return null;
  const browserNext = rootStops[rootStops.indexOf(active) + step];
  return browserNext && !range.includes(browserNext) ? rangeStops[index + step] ?? null : null;
}

/** 묶음의 끝에서는 고리의 이웃으로 감고, 묶음 안에서는 브라우저에 맡긴다. */
function moveAlongRing(active: Element, backward: boolean, { groups, ring }: TabRing): TabMove {
  const isGroupEdge = groups.some((group) => active === group[backward ? 0 : group.length - 1]);
  if (!isGroupEdge) return "browser";
  const index = ring.findIndex((element) => element === active);
  return [ring[(index + (backward ? -1 : 1) + ring.length) % ring.length]];
}

/** 지금 포커스에서 Tab을 누르면 어디로 갈지 정한다. 포커스를 옮기지는 않는다. */
export function getTabMove(container: HTMLElement, press: TabPress): TabMove {
  const { range, active, backward } = press;
  const tabRing = getTabRing(range);
  const { layers, ring } = tabRing;
  const activeLayer = layers.find((layer) => active && layer.contains(active));

  if (activeLayer && hasFocusGuard(activeLayer)) return moveInGuardedLayer(press, activeLayer, ring);

  const detour = getGuardAtRingEdge(press, tabRing) ?? getStopPastCovered(press, tabRing);
  if (detour) return [detour];

  if (!ring.length) return [container];
  if (!active || (!range.includes(active) && !activeLayer)) {
    return [ring[backward ? ring.length - 1 : 0]];
  }
  // 범위 안이지만 고리에 없는 요소(컨테이너·부모 시트 자체, tabindex=-1 요소)는
  // 브라우저 기본 이동이 고리 밖으로 갈 수 있으므로 DOM 순서상 다음 고리 요소로 옮긴다.
  // shadow DOM 호스트는 내부 순서를 알 수 없어 기본 이동에 맡기고 focusin 폴백이 받는다.
  if (active instanceof HTMLElement && !active.shadowRoot && !ring.includes(active)) {
    return [stepFrom(ring, active, backward) ?? container];
  }
  return moveAlongRing(active, backward, tabRing);
}
