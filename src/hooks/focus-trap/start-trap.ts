import { getFloatingLayers, getLayerTrigger, isInActionToast } from "./floating-layers";
import { focusOrHold, getFocusedElement, isFocusable, moveFocus } from "./focus-element";
import { getRingEnd, getStopFrom, getTabMove } from "./tab-move";
import { getTabbableElements } from "./tabbable";
import { createRangeReader, type TrapRange } from "./trap-range";

const MODIFIER_KEYS = ["Shift", "Alt", "Control", "Meta"];

/** 다음 태스크에 할 일 하나. 새로 예약하면 앞의 것을 지우고, `signal`이 끝나면 돌지 않는다. */
function createNextTask(signal: AbortSignal) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const cancel = () => clearTimeout(timer);
  signal.addEventListener("abort", cancel);
  return {
    cancel,
    schedule: (task: () => void) => {
      cancel();
      timer = setTimeout(task);
    },
  };
}

/**
 * Tab 키가 일으킨 포커스 이동을 가려낸다. 클릭·터치, 다른 키, 프로그램 `focus()`로 옮긴 포커스는 Tab 이동이 아니다.
 * Tab이 문서 밖(브라우저 UI)으로 나갔으면 다음 태스크에 `onLeave`를 부른다.
 */
function trackTabTravel(signal: AbortSignal, onLeave: (backward: boolean) => void) {
  // 브라우저의 Tab 이동은 keydown과 같은 태스크에서 끝나므로 다음 태스크에 지운다.
  let press: { backward: boolean } | null = null;
  // 문서 밖에 나갔다가 키보드로 돌아오는 중인지. 다른 입력이 있으면 지운다.
  let isAway = false;
  const pressEnd = createNextTask(signal);
  const leave = createNextTask(signal);

  const trackKey = (event: KeyboardEvent) => {
    if (MODIFIER_KEYS.includes(event.key)) return;
    isAway = false;
    pressEnd.cancel();
    press = null;
    if (event.key !== "Tab" || event.ctrlKey || event.metaKey) return;
    press = { backward: event.shiftKey };
    pressEnd.schedule(() => {
      press = null;
    });
  };
  const trackPointer = () => {
    press = null;
    isAway = false;
  };
  // 나갈 때는 focusin이 없다. 창 전환은 activeElement가 그대로라 건드리지 않는다. 제거로 인한 유실은 watchRemoval이 맡는다.
  const trackLeave = ({ target, relatedTarget }: FocusEvent) => {
    if (!press || relatedTarget !== null || !(target instanceof Node) || !target.isConnected) return;
    const { backward } = press;
    isAway = true;
    leave.schedule(() => {
      if (isAway && !getFocusedElement()) onLeave(backward);
    });
  };
  // 안쪽 위젯이 전파를 멈춰도 입력 종류는 알아야 하므로 capture 단계에서 기록한다.
  document.addEventListener("keydown", trackKey, { capture: true, signal });
  document.addEventListener("pointerdown", trackPointer, { capture: true, signal });
  document.addEventListener("focusout", trackLeave, { signal });

  return {
    /** Tab으로 `target`에 왔으면 그 방향. 문서 밖에서 돌아왔으면 방향 대신 떨어진 위치로 판단한다(컨테이너 뒤면 역방향). */
    getArrival: (container: HTMLElement, target: Node): { backward: boolean } | null => {
      if (press || !isAway) return press;
      const position = container.compareDocumentPosition(target);
      return { backward: !!(position & Node.DOCUMENT_POSITION_FOLLOWING) };
    },
    /** 문서 밖에서 다 돌아왔다. */
    settle: () => {
      isAway = false;
    },
  };
}

/** 포커스된 레이어나 토스트가 제거되어 포커스가 body로 유실되면 `onLost`를 부른다. */
function watchRemoval(signal: AbortSignal, onLost: (restore: HTMLElement | null) => void) {
  let watched: { element: HTMLElement; restore: HTMLElement | null } | null = null;
  const recovery = createNextTask(signal);
  const observer = new MutationObserver(() => {
    if (!watched || watched.element.isConnected) return;
    const { restore } = watched;
    unwatch();
    // focusout과 focusin 사이에는 activeElement가 잠시 body라 다음 태스크에서 다시 확인한다.
    recovery.schedule(() => {
      if (!getFocusedElement()) onLost(restore);
    });
  });
  const unwatch = () => {
    watched = null;
    observer.disconnect();
  };
  signal.addEventListener("abort", unwatch);
  return {
    unwatch,
    watch: (element: HTMLElement, restore: HTMLElement | null) => {
      watched = { element, restore };
      observer.observe(document.body, { childList: true, subtree: true });
    },
  };
}

interface StartTrapOptions {
  cover: HTMLElement | null | undefined;
  /** 지금 이 트랩이 포커스를 다뤄도 되는지. */
  canTrap: () => boolean;
}

/** 컨테이너 안에서 Tab을 돌린다. 돌려받은 함수를 부르면 멈춘다. */
export function startTrap(container: HTMLElement, { cover, canTrap }: StartTrapOptions): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  const getRange = createRangeReader(container, cover);
  const isTrapping = () => container.isConnected && canTrap();

  const { activeElement } = document;
  let lastInRange =
    activeElement instanceof HTMLElement && getRange().includes(activeElement)
      ? activeElement
      : null;

  let isRedirecting = false;
  const redirect = (element: HTMLElement) => {
    isRedirecting = true;
    try {
      moveFocus(element);
    } finally {
      isRedirecting = false;
    }
  };

  const travel = trackTabTravel(signal, (backward) => {
    if (isTrapping()) redirect(getRingEnd(getRange(), backward) ?? container);
  });

  const removal = watchRemoval(signal, (restore) => {
    if (!isTrapping()) return;
    const last = lastInRange && getRange().includes(lastInRange) ? lastInRange : null;
    const target = [restore, last].find((element) => element?.isConnected && isFocusable(element));
    focusOrHold(target ?? getTabbableElements(container)[0] ?? container);
  });

  // Tab 이동이 범위·편입 레이어 밖(배경, 덮인 본문 등)에 떨어졌으면 고리로 되돌린다.
  // keydown 예측이 빗나가는 경로(라디오 그룹, 스크롤 컨테이너 등)를 여기서 받는다.
  const bringBack = (range: TrapRange, target: HTMLElement) => {
    const arrival = travel.getArrival(container, target);
    if (!arrival || isRedirecting || !isTrapping()) return;
    travel.settle();
    redirect(getStopFrom(range, target, arrival.backward) ?? lastInRange ?? container);
  };

  const handleFocusIn = ({ target }: FocusEvent) => {
    // 다른 focusin 처리 중에 포커스가 다시 옮겨졌으면 이 이벤트는 지난 상태다.
    if (!(target instanceof HTMLElement) || target !== document.activeElement) return;
    const range = getRange();
    if (range.includes(target)) {
      lastInRange = target;
      removal.unwatch();
      if (document.hasFocus()) travel.settle();
      return;
    }
    if (isInActionToast(target)) {
      removal.watch(target, lastInRange);
      return;
    }
    const layer = getFloatingLayers(range).find((item) => item.contains(target));
    if (layer) {
      removal.watch(target, getLayerTrigger(range, layer));
      return;
    }
    removal.unwatch();
    bringBack(range, target);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    // 안쪽 위젯이 Tab을 직접 처리했거나 Ctrl·Meta 조합(탭 전환 등)이면 관여하지 않는다.
    // Alt+Tab은 일반 Tab과 같이 다룬다 — macOS Safari의 Option+Tab은 모든 요소를 순회한다.
    if (event.key !== "Tab" || event.defaultPrevented || event.ctrlKey || event.metaKey) return;
    if (!canTrap()) return;
    const move = getTabMove(container, {
      range: getRange(),
      active: document.activeElement,
      backward: event.shiftKey,
    });
    if (move === "browser") return;
    event.preventDefault();
    move.forEach(moveFocus);
  };

  document.addEventListener("focusin", handleFocusIn, { signal });
  document.addEventListener("keydown", handleKeyDown, { signal });
  return () => controller.abort();
}
