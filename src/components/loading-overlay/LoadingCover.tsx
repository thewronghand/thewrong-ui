import { useEffect, useRef, useState, type RefObject } from "react";

import { slot } from "@/components/_shared/slot";
import { usePresence } from "@/components/_shared/use-presence";
import { Spinner } from "@/components/loading-spinner";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { useCoverFocus } from "./use-cover-focus";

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
  /** 대화상자가 열릴 때 포커스할 요소. 덮여 있으면 덮개가 맡았다가 끝난 뒤에 보낸다. */
  initialFocus?: RefObject<HTMLElement | null>;
}

/**
 * 가장 가까운 `relative` 상자를 덮는 로딩 표시. `LoadingOverlay`와 대화상자의 `loading`이 함께 쓴다.
 *
 * 조작은 바로 막고 그림만 늦게 그린다. 늦게 막으면 그 사이에 친 값이 불러온 값에 덮인다.
 */
export function LoadingCover({ loading, message: givenMessage, content, initialFocus }: LoadingCoverProps) {
  const messages = useMessages();
  const message = givenMessage ?? messages.loading;
  const isShown = useSteadyLoading(loading);
  const { isMounted, ref } = usePresence(isShown);
  const isCovered = loading || isShown;
  const cover = useRef<HTMLDivElement>(null);
  const releaseFocus = useCoverFocus({ isCovered, content, cover, initialFocus });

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
            <span className={message ? "text-sm font-medium text-fg-default" : "sr-only"}>{message || messages.loading}</span>
          </div>
        </div>
      )}
    </div>
  );
}
