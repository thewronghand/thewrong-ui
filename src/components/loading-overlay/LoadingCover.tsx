import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

import { slot } from "@/components/_shared/slot";
import { usePresence } from "@/components/_shared/use-presence";
import { Spinner } from "@/components/loading-spinner";
import { FOCUS_BLOCKED, getTabbableElements, returnFocus } from "@/hooks/useFocusTrap";
import { cn } from "@/lib/utils";

/** 이보다 빨리 끝나는 로딩은 덮개를 그리지 않는다. */
const SHOW_DELAY = 200;
/** 한 번 그린 덮개는 적어도 이만큼 남긴다. */
const MIN_VISIBLE = 400;

/** 덮개를 늦게 그리고 너무 일찍 지우지 않아 번쩍임을 막는다. */
function useSteadyLoading(loading: boolean) {
  const [isShown, setIsShown] = useState(false);
  const shownAt = useRef(0);
  useEffect(() => {
    if (loading === isShown) return;
    const wait = loading ? SHOW_DELAY : shownAt.current + MIN_VISIBLE - performance.now();
    const timer = setTimeout(() => {
      shownAt.current = performance.now();
      setIsShown(loading);
    }, wait);
    return () => clearTimeout(timer);
  }, [loading, isShown]);
  return isShown;
}

/** 덮개 하나가 걷힐 때마다 `document`에 보내는 이벤트. */
const UNCOVERED = "thewrong-ui:uncovered";

const getDialog = (element: HTMLElement) => element.closest<HTMLElement>('[role="dialog"]');

/** `region`을 가리며 열려 있는 서브뷰. */
function getCoveringSubView(region: HTMLElement) {
  const subView = getDialog(region)?.querySelector<HTMLElement>('[data-ui="modal-sub-view"]:not([inert])');
  return subView && !subView.contains(region) ? subView : null;
}

export interface LoadingCoverProps {
  loading: boolean;
  message?: string;
  /** 덮을 내용. 덮인 동안 `inert`가 된다. 덮개보다 앞에 놓인 형제여야 한다. */
  content: RefObject<HTMLElement | null>;
  /** 대화상자가 열릴 때 포커스할 요소. 덮여 있거나 비활성이면 덮개가 맡았다가 끝난 뒤에 보낸다. */
  initialFocus?: RefObject<HTMLElement | null>;
}

/**
 * 가장 가까운 `relative` 상자를 덮는 로딩 표시. `LoadingOverlay`와 대화상자의 `loading`이 함께 쓴다.
 *
 * 조작은 바로 막고 그림만 늦게 그린다. 늦게 막으면 그 사이에 친 값이 불러온 값에 덮인다.
 */
export function LoadingCover({ loading, message = "불러오는 중", content, initialFocus }: LoadingCoverProps) {
  const isShown = useSteadyLoading(loading);
  const { isMounted, ref } = usePresence(isShown);
  const isCovered = loading || isShown;
  const cover = useRef<HTMLDivElement>(null);
  const wasCovered = useRef(false);
  const initialFocusRef = useRef(initialFocus);
  initialFocusRef.current = initialFocus;
  /** 걷힌 뒤 돌아갈 자리. 걷힐 때 읽는다. */
  const returnTo = useRef<(() => HTMLElement | null) | null>(null);
  /** 내용 안에서 마지막으로 포커스한 요소. 내용에서 연 패널이 닫힐 때 돌아올 자리다. */
  const lastInside = useRef<HTMLElement | null>(null);

  /** 지금 포커스한 요소를 돌아갈 자리로 삼는다. 대화상자를 덮었으면 그 밖은 돌아갈 자리가 아니다. */
  const rememberFocus = () => {
    const region = content.current;
    const active = document.activeElement;
    const isTarget = region && active instanceof HTMLElement && active !== cover.current && !active.contains(region) && (getDialog(region) ?? document.body).contains(active);
    returnTo.current = isTarget ? () => active : null;
  };

  // 덮으면서 사라지거나 비활성이 되는 요소도 알 수 있게 화면이 바뀌기 전에 읽는다.
  if (isCovered && !wasCovered.current && typeof document !== "undefined") rememberFocus();

  /** 덮개에 있거나 갈 곳을 잃은 포커스를 내보낸다. 걷힌 덮개에는 포커스가 남지 않는다. */
  const releaseFocus = () => {
    const region = content.current;
    const status = cover.current;
    if (!region || !status) return;
    const from = returnTo.current?.();
    const active = document.activeElement;
    // 닫기 버튼 등으로 옮긴 포커스는 건드리지 않는다. 대화상자 자체나 body에 있으면 돌아갈 자리가 있을 때만 옮긴다.
    if (active !== status && !(from && active?.contains(status))) return;
    returnTo.current = null;
    region.inert = false;
    const dialog = getDialog(region);
    const subView = getCoveringSubView(region);
    const candidates = [from, lastInside.current, getTabbableElements(subView ?? region)[0], dialog && getTabbableElements(dialog)[0], dialog];
    for (const element of candidates) {
      // 서브뷰에 가린 내용으로는 보내지 않는다.
      if (!element || (subView && region.contains(element))) continue;
      // 다른 덮개에 아직 덮여 있거나 비활성이면 그 덮개가 이어서 맡는다.
      if (returnFocus(element)) return;
    }
    status.blur();
  };

  useLayoutEffect(() => {
    const region = content.current;
    const status = cover.current;
    if (!region || !status) return;
    const remember = (event: FocusEvent) => {
      lastInside.current = event.target as HTMLElement;
    };
    // 대화상자가 열리며 옮기려던 포커스와, 모달·서브뷰·팝오버·토스트가 닫히며 돌려준 포커스를 걷힐 때까지 맡아 둔다.
    const hold = (event: Event) => {
      const target = event.target as HTMLElement;
      // 푸터의 버튼처럼 내용 밖에 있어도 불러오는 동안만 비활성이면 맡는다. 다른 덮개나 대화상자 안의 요소는 맡지 않는다.
      const isDisabledNearby = target.matches(":disabled") && !target.closest("[inert]") && getDialog(target) === getDialog(region);
      if (!region.inert || !(region.contains(target) || isDisabledNearby)) return;
      // 값이 오면서 폼이 새로 만들어지면 `initialFocus`도 새 요소를 가리키므로 걷힐 때 읽는다.
      const isInitial = target === initialFocusRef.current?.current;
      returnTo.current = isInitial ? () => initialFocusRef.current?.current ?? null : () => target;
      status.focus({ preventScroll: true });
    };
    // 맡은 버튼이 다른 덮개의 로딩 때문에 비활성이었으면 그 덮개가 걷힐 때 바로 돌려준다.
    const retry = () => {
      if (region.inert && document.activeElement === status) returnTo.current?.()?.focus({ preventScroll: true });
    };
    region.addEventListener("focusin", remember);
    document.addEventListener(FOCUS_BLOCKED, hold);
    document.addEventListener(UNCOVERED, retry);
    return () => {
      region.removeEventListener("focusin", remember);
      document.removeEventListener(FOCUS_BLOCKED, hold);
      document.removeEventListener(UNCOVERED, retry);
      region.inert = false;
    };
  }, [content]);

  // 덮이거나 걷힐 때만 포커스를 옮긴다. 다시 그릴 때마다 옮기면 사용자가 옮긴 포커스를 빼앗는다.
  useLayoutEffect(() => {
    const region = content.current;
    const status = cover.current;
    if (!region || !status) return;
    if (isCovered) {
      // 함께 나타났으면 그리는 동안에는 내용이 아직 없었다.
      if (!returnTo.current) rememberFocus();
      const from = returnTo.current?.();
      if (from && (region.contains(from) || !from.isConnected || from.matches(":disabled"))) {
        // inert나 disabled가 되면 포커스가 사라지므로 덮개로 옮겨 둔다. Tab은 이 자리에서 이어진다.
        status.focus({ preventScroll: true });
      } else if (from) {
        // 덮개와 상관없는 요소라 사용자가 포커스를 빼도 되돌리지 않는다. 닫히는 팝오버처럼 사라졌을 때만 갈 곳을 찾는다.
        returnTo.current = () => (from.isConnected ? null : from);
      }
    } else {
      releaseFocus();
    }
    region.inert = isCovered;
    if (wasCovered.current && !isCovered) document.dispatchEvent(new Event(UNCOVERED));
    wasCovered.current = isCovered;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 덮이거나 걷힐 때만 돈다.
  }, [isCovered]);

  return (
    // 스크린리더가 문구를 읽도록 상태 영역은 늘 두고 안쪽만 바꾼다.
    <div
      ref={cover}
      role="status"
      tabIndex={-1}
      // 덮인 동안 덮개에서 연 확인 창이 걷힌 뒤에 닫히면 포커스가 여기로 돌아온다.
      onFocus={isCovered ? undefined : releaseFocus}
      className={cn("absolute inset-0 z-10 rounded-[inherit] outline-none", !isCovered && "pointer-events-none")}
    >
      {isMounted && (
        <div
          ref={ref}
          {...slot("loading-overlay")}
          className="ui-motion-fade flex size-full flex-col rounded-[inherit] bg-bg-surface/70 backdrop-blur-[2px]"
        >
          {/* 내용이 화면보다 길어도 보이는 곳에 머문다. */}
          <div {...slot("loading-overlay-indicator")} className="sticky inset-y-4 m-auto flex flex-col items-center gap-2 text-center">
            <Spinner size="medium" />
            <span className={message ? "text-sm font-medium text-fg-default" : "sr-only"}>{message || "불러오는 중"}</span>
          </div>
        </div>
      )}
    </div>
  );
}
