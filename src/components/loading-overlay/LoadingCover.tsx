import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

import { slot } from "@/components/_shared/slot";
import { usePresence } from "@/components/_shared/use-presence";
import { Spinner } from "@/components/loading-spinner";
import { FOCUS_BLOCKED, getTabbableElements } from "@/hooks/useFocusTrap";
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

export interface LoadingCoverProps {
  loading: boolean;
  message?: string;
  /** 덮을 내용. 덮인 동안 `inert`가 된다. 덮개보다 앞에 놓인 형제여야 한다. */
  content: RefObject<HTMLElement | null>;
  /** 처음부터 덮인 채로 나타날 때, 끝난 뒤 포커스할 요소. */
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
  /** 걷힌 뒤 돌아갈 자리. */
  const returnTo = useRef<HTMLElement | null>(null);
  /** 내용 안에서 마지막으로 포커스한 요소. 내용에서 연 패널이 닫힐 때 돌아올 자리다. */
  const lastInside = useRef<HTMLElement | null>(null);
  /** 처음부터 덮여 `initialFocus`로 아직 가지 못했다. */
  const isInitialPending = useRef(false);
  const isFirst = useRef(true);
  const wasCovered = useRef(false);

  // 덮으면서 사라지거나 비활성이 되는 요소도 알 수 있게 화면이 바뀌기 전에 읽는다.
  if (isCovered && !wasCovered.current && typeof document !== "undefined") {
    const active = document.activeElement;
    if (active !== cover.current) returnTo.current = active instanceof HTMLElement && active !== document.body ? active : null;
  }
  wasCovered.current = isCovered;

  useLayoutEffect(() => {
    const region = content.current;
    const status = cover.current;
    if (!region || !status) return;
    const remember = (event: FocusEvent) => {
      lastInside.current = event.target as HTMLElement;
    };
    // 모달이나 서브뷰가 닫히며 돌려준 포커스를 걷힐 때까지 맡아 둔다.
    const hold = (event: Event) => {
      if (!region.inert) return;
      returnTo.current = event.target as HTMLElement;
      status.focus({ preventScroll: true });
    };
    region.addEventListener("focusin", remember);
    region.addEventListener(FOCUS_BLOCKED, hold);
    return () => {
      region.removeEventListener("focusin", remember);
      region.removeEventListener(FOCUS_BLOCKED, hold);
      region.inert = false;
    };
  }, [content]);

  useLayoutEffect(() => {
    const region = content.current;
    const status = cover.current;
    if (!region || !status) return;
    // 대화상자를 덮었으면 그 밖으로 포커스를 내보내지 않는다.
    const scope = status.closest<HTMLElement>('[role="dialog"]') ?? document.body;

    if (isCovered) {
      if (isFirst.current) {
        const active = document.activeElement;
        if (active !== document.body && scope.contains(active)) returnTo.current = active as HTMLElement;
        else if (initialFocus) {
          // 덮개 뒤에 놓인 푸터의 버튼은 아직 ref에 없으므로 걷힐 때 읽는다.
          isInitialPending.current = true;
          status.focus({ preventScroll: true });
        }
      }
      const from = returnTo.current;
      if (from && document.activeElement !== status && (region.contains(from) || !from.isConnected || from.matches(":disabled")))
        // inert나 disabled가 되면 포커스가 사라지므로 덮개로 옮겨 둔다. Tab은 이 자리에서 이어진다.
        status.focus({ preventScroll: true });
    } else if (!isFirst.current) {
      const from = isInitialPending.current ? initialFocus?.current : returnTo.current;
      // 덮개, 대화상자 자체, body에 있으면 갈 곳을 잃은 것이다. 닫기 버튼 등으로 옮긴 포커스는 건드리지 않는다.
      if (from && document.activeElement?.contains(status)) {
        region.inert = false;
        const candidates = [from, lastInside.current];
        if (lastInside.current || region.contains(from)) candidates.push(getTabbableElements(region)[0]);
        for (const element of candidates) {
          if (!element || !scope.contains(element)) continue;
          element.focus({ preventScroll: true });
          if (document.activeElement === element) break;
        }
      }
      isInitialPending.current = false;
    }
    region.inert = isCovered;
    isFirst.current = false;
  }, [isCovered, content, initialFocus]);

  return (
    // 스크린리더가 문구를 읽도록 상태 영역은 늘 두고 안쪽만 바꾼다.
    <div ref={cover} role="status" tabIndex={-1} className={cn("absolute inset-0 z-10 rounded-[inherit] outline-none", !isCovered && "pointer-events-none")}>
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
