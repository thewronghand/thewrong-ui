import { useLayoutEffect, useRef, type RefObject } from "react";

import { FOCUS_BLOCKED, getTabbableElements } from "@/hooks/useFocusTrap";

/** 덮개 하나가 걷힐 때마다 `document`에 보내는 이벤트. */
const UNCOVERED = "thewrong-ui:uncovered";

/** 다른 덮개에 포커스를 넘길 때 `FOCUS_BLOCKED`에 함께 싣는 값. */
interface Handoff {
  /** 끝내 돌아갈 요소를 쓸 수 없을 때 대신 갈 내용. */
  home: HTMLElement;
  /** 이 순번부터 덮인 덮개만 맡는다. */
  since: number;
}

interface Cover {
  region: HTMLElement;
  /** 덮인 순번. 한 번에 함께 덮인 덮개끼리는 같다. */
  turn: number;
}

/** 지금 덮여 있는 덮개. 나중에 덮인 것이 뒤에 온다. */
const covers: Cover[] = [];
/** 덮개가 책임지는 범위와 그 덮개의 내용. `LoadingOverlay`는 감싼 내용, 대화상자의 덮개는 대화상자 전체를 책임진다. */
const territories = new WeakMap<Element, HTMLElement>();
/** 사라진 요소가 누구의 것이었는지 알 수 있게 포커스할 때 적어 둔다. */
const lastOwners = new WeakMap<Element, HTMLElement>();
/** 포커스를 맡아 두는 덮개들. */
const statuses = new WeakSet<Element>();
/** 책임지는 범위 안에서 마지막으로 포커스한 요소. 밖에 그려지는 팝오버와 토스트는 들지 않는다. */
let lastFocused: Element | null = null;

let turn = 0;
let isTurnOpen = false;
/** 같은 커밋에서 덮인 덮개에는 같은 순번을 준다. 한 커밋의 layout effect는 끊기지 않고 돈다. */
function takeTurn() {
  if (!isTurnOpen) {
    isTurnOpen = true;
    turn += 1;
    queueMicrotask(() => {
      isTurnOpen = false;
    });
  }
  return turn;
}

function removeCover(region: HTMLElement) {
  const index = covers.findIndex((cover) => cover.region === region);
  return index < 0 ? undefined : covers.splice(index, 1)[0];
}

const getDialog = (element: HTMLElement) => element.closest<HTMLElement>('[role="dialog"]');

/** 요소를 책임지는 덮개의 내용. 안쪽 것부터 준다. 덮여 있지 않은 덮개도 든다. */
function getOwners(element: HTMLElement): HTMLElement[] {
  const owners: HTMLElement[] = [];
  for (let node: Element | null = element; node; node = node.parentElement) {
    const region = territories.get(node);
    if (region) owners.push(region);
  }
  const last = lastOwners.get(element);
  return owners.length || element.isConnected || !last ? owners : [last];
}

/**
 * 포커스하지 못한 요소를 맡을 덮개.
 *
 * 그 요소를 책임지는 덮개가 덮여 있으면 가장 안쪽 것이 맡는다. 없으면 로딩 때문에 비활성이 되거나 사라진 것으로 보고
 * 같은 대화상자에서 가장 나중에 덮인 것이 맡는다. 먼저 덮여 있던 덮개는 상관없는 로딩이다.
 */
function getHolder(element: HTMLElement, dialog: HTMLElement | null, since = 0): HTMLElement | undefined {
  const isCovered = (region: HTMLElement) => covers.some((cover) => cover.region === region);
  const owner = getOwners(element).find(isCovered);
  if (owner) return owner;
  if (element.isConnected && !element.matches(":disabled")) return undefined;
  return covers.filter((cover) => cover.turn >= since && getDialog(cover.region) === dialog).pop()?.region;
}

/** `region`을 가리며 열려 있는 서브뷰. */
function getCoveringSubView(region: HTMLElement) {
  const subView = getDialog(region)?.querySelector<HTMLElement>('[data-ui="modal-sub-view"]:not([inert])');
  return subView && !subView.contains(region) ? subView : null;
}

function tryFocus(element: HTMLElement | null | undefined): boolean {
  element?.focus({ preventScroll: true });
  return !!element && document.activeElement === element;
}

export interface CoverFocusOptions {
  isCovered: boolean;
  /** 덮을 내용. 덮인 동안 `inert`가 된다. */
  content: RefObject<HTMLElement | null>;
  /** 포커스를 맡아 두는 덮개. */
  cover: RefObject<HTMLElement | null>;
  /** 대화상자의 본문을 덮는지. 푸터의 버튼도 책임진다. */
  coversDialog?: boolean;
  initialFocus?: RefObject<HTMLElement | null>;
}

/**
 * 덮인 동안 내용을 막고 포커스를 맡았다가, 걷히면 제자리로 돌려준다.
 *
 * 걷힌 덮개에 포커스가 닿으면 부를 함수를 돌려준다.
 */
export function useCoverFocus({ isCovered, content, cover, coversDialog = false, initialFocus }: CoverFocusOptions) {
  const wasCovered = useRef(false);
  const initialFocusRef = useRef(initialFocus);
  initialFocusRef.current = initialFocus;
  /** 걷힌 뒤 돌아갈 자리. 걷힐 때 읽는다. */
  const returnTo = useRef<(() => HTMLElement | null) | null>(null);
  /** 돌아갈 자리를 쓸 수 없을 때 대신 갈 내용. 비어 있으면 그 자리를 책임지는 덮개의 내용이다. */
  const home = useRef<HTMLElement | null>(null);
  /** 내용 안에서 마지막으로 포커스한 요소. */
  const lastInside = useRef<HTMLElement | null>(null);

  /** 지금 포커스한 요소를 돌아갈 자리로 삼는다. 대화상자를 덮었으면 그 밖은 돌아갈 자리가 아니다. */
  const rememberFocus = () => {
    const region = content.current;
    const active = document.activeElement;
    const isTarget = region && active instanceof HTMLElement && active !== cover.current && !active.contains(region) && (getDialog(region) ?? document.body).contains(active);
    returnTo.current = isTarget ? () => active : null;
    home.current = null;
  };

  // 덮으면서 사라지거나 비활성이 되는 요소도 알 수 있게 화면이 바뀌기 전에 읽는다.
  if (isCovered && !wasCovered.current && typeof document !== "undefined") rememberFocus();

  /** 덮개에 있거나 갈 곳을 잃은 포커스를 내보낸다. 걷힌 덮개에는 포커스가 남지 않는다. */
  const releaseFocus = (coveredTurn = 0) => {
    const region = content.current;
    const status = cover.current;
    if (!region || !status) return;
    const from = returnTo.current?.();
    const active = document.activeElement;
    // 닫기 버튼 등으로 옮긴 포커스는 건드리지 않는다. 대화상자 자체나 body에 있으면 돌아갈 자리가 있을 때만 옮긴다.
    if (active !== status && !(from && active?.contains(status))) return;
    returnTo.current = null;
    region.inert = false;
    if (tryFocus(from)) return;

    const owner = home.current ?? (from && getOwners(from)[0]);
    const place = owner?.isConnected ? owner : region;
    // 다른 덮개에 아직 덮여 있거나, 함께 시작한 다른 로딩 때문에 비활성일 수 있으면 그 덮개가 이어서 맡는다.
    const next = from?.isConnected && (from.closest("[inert]") || !getOwners(from).includes(region));
    if (next) {
      from.dispatchEvent(new CustomEvent<Handoff>(FOCUS_BLOCKED, { bubbles: true, detail: { home: place, since: coveredTurn } }));
      if (document.activeElement !== active) return;
    }
    const last = lastInside.current;
    const dialog = getDialog(region);
    const subView = getCoveringSubView(place);
    const candidates = [
      place.contains(last) ? last : null,
      getTabbableElements(subView ?? place)[0],
      getTabbableElements(region)[0],
      dialog && getTabbableElements(dialog)[0],
      dialog,
    ];
    // 서브뷰에 가린 내용으로는 보내지 않는다.
    if (candidates.some((element) => !(subView && element && (place.contains(element) || region.contains(element))) && tryFocus(element))) return;
    status.blur();
  };

  useLayoutEffect(() => {
    const region = content.current;
    const status = cover.current;
    if (!region || !status) return;
    const territory = (coversDialog && getDialog(region)) || region;
    territories.set(territory, region);
    statuses.add(status);

    const remember = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (statuses.has(target)) return;
      lastFocused = target;
      const owner = getOwners(target)[0];
      if (owner) lastOwners.set(target, owner);
      if (region.contains(target)) lastInside.current = target;
    };
    // 대화상자가 열리며 옮기려던 포커스와, 모달·서브뷰·팝오버·토스트가 닫히며 돌려준 포커스를 걷힐 때까지 맡아 둔다.
    const hold = (event: Event) => {
      const target = event.target as HTMLElement;
      const handoff = (event as CustomEvent<Handoff | null>).detail;
      if (!region.inert || getHolder(target, getDialog(region), handoff?.since) !== region) return;
      if (getDialog(target) !== getDialog(region)) return;
      // 값이 오면서 폼이 새로 만들어지면 `initialFocus`도 새 요소를 가리키므로 걷힐 때 읽는다.
      const isInitial = target === initialFocusRef.current?.current;
      returnTo.current = isInitial ? () => initialFocusRef.current?.current ?? null : () => target;
      home.current = handoff?.home ?? null;
      status.focus({ preventScroll: true });
    };
    // 맡은 버튼이 다른 덮개의 로딩 때문에 비활성이었으면 그 덮개가 걷힐 때 바로 돌려준다.
    const retry = () => {
      if (region.inert && document.activeElement === status) tryFocus(returnTo.current?.());
    };
    territory.addEventListener("focusin", remember);
    document.addEventListener(FOCUS_BLOCKED, hold);
    document.addEventListener(UNCOVERED, retry);
    return () => {
      territory.removeEventListener("focusin", remember);
      document.removeEventListener(FOCUS_BLOCKED, hold);
      document.removeEventListener(UNCOVERED, retry);
      if (territories.get(territory) === region) territories.delete(territory);
      removeCover(region);
      region.inert = false;
    };
  }, [content, cover, coversDialog]);

  // 덮이거나 걷힐 때만 포커스를 옮긴다. 다시 그릴 때마다 옮기면 사용자가 옮긴 포커스를 빼앗는다.
  useLayoutEffect(() => {
    const region = content.current;
    const status = cover.current;
    if (!region || !status) return;
    const previous = removeCover(region);
    if (isCovered) {
      covers.push({ region, turn: takeTurn() });
      // 함께 나타났으면 그리는 동안에는 내용이 아직 없었다.
      if (!returnTo.current) rememberFocus();
      const from = returnTo.current?.();
      if (from && (region.contains(from) || !from.isConnected || from.matches(":disabled"))) {
        // inert나 disabled가 되면 포커스가 사라지므로 덮개로 옮겨 둔다. Tab은 이 자리에서 이어진다.
        // 함께 덮인 덮개가 이미 맡았으면 그 요소를 책임지는 덮개만 넘겨받는다.
        const isHeld = !!document.activeElement && statuses.has(document.activeElement);
        if (getOwners(from).includes(region) || !isHeld) status.focus({ preventScroll: true });
      } else if (from) {
        // 덮개와 상관없는 요소라 사용자가 포커스를 빼도 되돌리지 않는다. 내용에서 연 팝오버가 닫히며 사라졌을 때만 연 요소로 보낸다.
        returnTo.current = () => (from.isConnected || lastFocused !== lastInside.current ? null : lastInside.current);
      }
    } else {
      releaseFocus(previous?.turn);
    }
    region.inert = isCovered;
    if (wasCovered.current && !isCovered) document.dispatchEvent(new Event(UNCOVERED));
    wasCovered.current = isCovered;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 덮이거나 걷힐 때만 돈다.
  }, [isCovered]);

  return releaseFocus;
}
