import { useEffect, useRef, type RefObject } from "react";

import { focusOrHold, isFocusable, moveFocus } from "./focus-trap/focus-element";
import { markClosed, markOpened, returnFocus } from "./focus-trap/return-focus";
import { startTrap } from "./focus-trap/start-trap";
import { getTabbableElements } from "./focus-trap/tabbable";
import { getParentDialog } from "./focus-trap/trap-range";

export interface UseFocusTrapOptions {
  enabled: boolean;
  canTrap?: () => boolean;
  trapFocus?: boolean;
  cover?: HTMLElement | null;
  /**
   * 열 때 지정한 컨테이너 내부 요소에 우선 포커스한다. `false`면 포커스를 옮기지 않는다. 사용자가 안으로 들어오면
   * 들어오기 직전 요소를 기억했다가, 포커스가 안에 있는 채로 닫힐 때만 돌려준다.
   */
  initialFocus?: RefObject<HTMLElement | null> | false;
  /** 닫힐 때 열기 직전 요소가 없거나 포커스를 받지 못하면 대신 포커스할 요소를 준다. */
  fallbackFocus?: () => HTMLElement | null;
}

/** 지정한 처음 요소가 컨테이너 안에 보이고 포커스를 받을 수 있는지. */
function canStartAt(container: HTMLElement, target: HTMLElement): boolean {
  return (
    container.contains(target) &&
    isFocusable(target) &&
    !target.closest("[hidden], [aria-hidden='true']")
  );
}

/** 포커스가 안에 없으면 첫 정지점에, 없으면 컨테이너 자체에 둔다. */
function focusFirst(container: HTMLElement) {
  // 방금 꺼진 요소는 아직 activeElement여도 곧 포커스를 잃는다.
  const active = document.activeElement;
  if (container.contains(active) && !active?.matches(":disabled")) return;
  const first = getTabbableElements(container)[0];
  if (!first && !container.hasAttribute("tabindex")) container.tabIndex = -1;
  moveFocus(first ?? container);
}

/**
 * 열린 컨테이너 안에서 Tab 포커스를 순환하고 닫힐 때 이전 포커스를 복원한다.
 * Portal처럼 노드가 늦게 연결되면 `container`에 연결된 노드를 전달한다.
 * 열리면 첫 tabbable에 포커스한다. 이미 내부에 포커스가 있으면 유지하고, 대상이 없으면 컨테이너 자체에 포커스한다.
 * `canTrap`은 중첩 오버레이에서 현재 트랩이 Tab을 처리할 수 있는지 판정한다.
 * 닫힐 때 포커스가 컨테이너·부유 레이어 안이거나 body이면 열기 직전 요소로 복원하고,
 * 소비자가 배경의 다른 요소로 옮겨 둔 포커스는 그대로 둔다. 컨테이너가 부모 dialog 안에 있고
 * 열기 직전 요소가 그 부모 밖이면(부모와 함께 열린 서브뷰 등) 부모의 첫 tabbable로 복원한다.
 * 겹친 컨테이너가 한꺼번에 닫히면 맨 아래 것을 열기 직전 요소로 복원한다.
 * `trapFocus`가 false여도 초기 포커스와 이 복원 규칙은 유지한다.
 * `cover`는 부모 dialog 시트의 일부만 덮는 서브뷰용이다. 덮는 요소를 전달하면 Tab 고리는
 * 부모 시트에서 덮인 영역을 뺀 나머지(헤더·footer 등)와 컨테이너를 DOM 순서로 잇는다.
 * 덮인 영역은 `cover`의 offsetParent(없으면 부모 요소)로 판정한다 — 절대 위치로 덮는 범위가
 * 곧 그 기준 요소이기 때문이다.
 * 부유 레이어는 `aria-controls`로 연결된 Floating UI 포털 또는 `data-focus-trap-layer`가
 * 붙은 포털만 인정한다. 연결을 알 수 없는 포털의 Tab은 컨테이너로 돌아오므로 해당 포털에
 * 표식을 붙이거나 `trapFocus: false`를 사용한다. 표식은 문서 전체에서 찾으므로 현재 트랩에
 * 편입할 포털에만 붙인다. `role="dialog"` + `aria-modal="true"`인 포털(서드파티 다이얼로그 등)은
 * 자기 트랩을 가진 별도 모달로 보고 표식이 있어도 편입하지 않는다 — 그 위에서 조작해야 하면
 * `trapFocus: false`를 사용한다.
 * 가드 없는 부유 레이어(Popover·표식 포털)는 트리거 바로 뒤가 아닌 컨테이너의
 * 모든 tabbable 뒤에 붙는다. 포털 DOM 위치와 무관하게 순환을 일정하게 하기 위해 트리거에서
 * Tab을 누르면 다음 필드로 가고, 패널은 한 바퀴의 마지막에 지난다. 열자마자 패널을 조작하려면
 * 패널 안으로 바로 포커스를 옮기는 컴포넌트나 Select·DatePicker처럼 floating-ui 포커스 관리가 있는 패널을 쓴다.
 * 액션 토스트가 top이면 트랩은 양보한다. 그동안에는 Tab이 컨테이너 밖으로 나갈 수 있다
 * (`backdrop: false` 알림성 토스트 포함).
 * Tab 이동으로 범위·편입 레이어·토스트 밖(배경, 서브뷰에 덮인 본문 등)에 떨어진 포커스는
 * 진행 방향의 다음 고리 요소로 되돌린다 — 라디오 그룹·스크롤 컨테이너처럼 브라우저의 Tab 순서를
 * 미리 알 수 없는 경로도 고리를 벗어나지 않게 하기 위해서다. Tab 키가 일으킨 이동(브라우저 UI로
 * 나갔다 키보드로 돌아오는 경우 포함)에만 반응하고, 클릭·터치, 다른 키, 프로그램 `focus()`로 옮긴
 * 포커스(Enter로 연 포털, 닫는 핸들러의 `focus()` 등)는 건드리지 않는다 — 연결·표식 없는 포털도
 * 클릭하면 조작할 수 있다. 그 포털을 Tab으로도 오가야 하면 표식을 붙인다.
 * 포커스가 있던 레이어나 토스트가 사라져 포커스가 body로 유실되면 연결 트리거, 컨테이너에서
 * 마지막으로 포커스됐던 요소, 컨테이너 첫 tabbable 순으로 되돌린다. 포커스 이동 도중에는
 * 잠시 body가 활성 요소가 되므로, 복구는 다음 태스크에서도 body일 때만 한다.
 *
 * 열려 있는 채로 내용이 바뀌어 포커스가 사라졌으면 돌려받은 `focusInside`로 다시 넣는다(안에 있으면 그대로 둔다).
 * 닫히기를 기다리지 않고 바로 돌려줘야 하면 `restoreFocus`를 부른다.
 *
 * @example
 * const [sheet, setSheet] = useState<HTMLDivElement | null>(null);
 * useFocusTrap(sheet, { enabled: open });
 * return <div ref={setSheet} tabIndex={-1}>...</div>;
 */
export function useFocusTrap(
  container: HTMLElement | null,
  { enabled, canTrap, trapFocus = true, cover, initialFocus, fallbackFocus }: UseFocusTrapOptions,
) {
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);
  const parentDialogRef = useRef<HTMLElement | null>(null);
  const wasEnabledRef = useRef(false);
  const isPassive = initialFocus === false;
  const wasPassiveRef = useRef(isPassive);
  // 포커스가 안으로 들어온 뒤 사용자가 밖으로 나가지 않았는지. 포커스된 요소가 사라져 body가 되어도 참으로 남는다.
  const isInsideRef = useRef(false);
  const canTrapRef = useRef(canTrap);
  canTrapRef.current = canTrap;
  const initialFocusRef = useRef(initialFocus);
  initialFocusRef.current = initialFocus;
  const fallbackFocusRef = useRef(fallbackFocus);
  fallbackFocusRef.current = fallbackFocus;
  const canTrapNow = () => !canTrapRef.current || canTrapRef.current();
  /** 포커스를 옮기지 않기로 했고 사용자도 안으로 들어오지 않았으면, 열고 닫아도 포커스를 건드리지 않는다. */
  const isLeftAlone = () => initialFocusRef.current === false && !isInsideRef.current;

  // 자식의 autoFocus가 커밋 중 실행되기 전에 열기 직전 포커스를 기억한다.
  // 포커스를 옮기지 않던 것이 열린 채 옮기는 것으로 바뀌면 그때가 새로 여는 때다.
  if (
    enabled &&
    typeof document !== "undefined" &&
    (!wasEnabledRef.current ||
      (wasPassiveRef.current && !isPassive && !isInsideRef.current))
  ) {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
  }
  wasEnabledRef.current = enabled;
  wasPassiveRef.current = isPassive;

  useEffect(() => {
    // 컨테이너가 빠지면 함께 비워 분리된 시트 DOM을 다음 열림까지 쥐고 있지 않는다.
    // 닫힘 복원은 enabled cleanup에서 먼저 끝나므로 그 뒤에 비워도 된다.
    containerRef.current = container;
    parentDialogRef.current = getParentDialog(container);
    // 열기 직전 요소도 닫힌 컨테이너가 사라질 때 놓는다. 열린 동안 컨테이너가 아직 없을 때는
    // 렌더 단계에서 기억한 값이므로 지우지 않는다.
    if (!container && !enabled) previousFocusRef.current = null;
  }, [container, enabled]);

  const restoreFocus = () => {
    if (isLeftAlone()) return;
    returnFocus({
      container: containerRef.current,
      parentDialog: parentDialogRef.current,
      opener: previousFocusRef.current,
      fallback: fallbackFocusRef.current,
    });
  };

  useEffect(() => {
    if (!enabled) return;
    // 사라지는 도중에 다시 열렸거나 StrictMode의 가짜 cleanup이 지나갔으면 닫힌 것이 아니다.
    if (containerRef.current) markOpened(containerRef.current);
    return () => {
      // 여기서 비우지 않는다 — StrictMode(dev)의 이중 effect가 가짜 cleanup을 먼저 부르고
      // 렌더 단계 기억은 다시 돌지 않으므로, 비우면 실제로 닫힐 때 복원할 요소가 없다.
      const current = containerRef.current;
      if (current) markClosed(current, previousFocusRef.current);
      restoreFocus();
    };
  }, [enabled]);

  const focusInside = () => {
    if (!enabled || !container || isLeftAlone()) return;
    const target = initialFocusRef.current ? initialFocusRef.current.current : null;
    if (target && canStartAt(container, target) && canTrapNow()) {
      focusOrHold(target);
      if (document.activeElement === target) return;
    }
    focusFirst(container);
  };

  useEffect(() => {
    focusInside();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 컨테이너가 열릴 때 한 번만 옮긴다.
  }, [container, enabled]);

  useEffect(() => {
    if (!enabled || !container) return;
    isInsideRef.current = container.contains(document.activeElement);
    const trackFocus = ({ target, relatedTarget }: FocusEvent) => {
      isInsideRef.current = container.contains(target as Node);
      if (
        initialFocusRef.current === false &&
        isInsideRef.current &&
        relatedTarget instanceof HTMLElement &&
        !container.contains(relatedTarget)
      ) {
        previousFocusRef.current = relatedTarget;
      }
    };
    const trackPointer = ({ target }: PointerEvent) => {
      if (!container.contains(target as Node)) isInsideRef.current = false;
    };
    document.addEventListener("focusin", trackFocus);
    document.addEventListener("pointerdown", trackPointer, true);
    return () => {
      isInsideRef.current = false;
      document.removeEventListener("focusin", trackFocus);
      document.removeEventListener("pointerdown", trackPointer, true);
    };
  }, [container, enabled]);

  useEffect(() => {
    if (!enabled || !container || !trapFocus) return;
    return startTrap(container, { cover, canTrap: canTrapNow });
  }, [container, enabled, trapFocus, cover]);

  return { focusInside, restoreFocus };
}
