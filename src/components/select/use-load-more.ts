import { useEffect, useState } from "react";

interface LoadMoreOptions {
  isOpen: boolean;
  onLoadMore: (() => void) | undefined;
  hasMore: boolean;
  isLoading: boolean;
}

/**
 * 무한스크롤. 목록 끝의 표식이 목록의 스크롤 칸 안에 보이면 onLoadMore를 부른다.
 * 받는 중에는 다시 부르지 않는다.
 */
export function useLoadMore({ isOpen, onLoadMore, hasMore, isLoading }: LoadMoreOptions) {
  // FloatingPortal 안의 두 요소는 첫 effect 실행 시점엔 아직 mount 안 된 상태일 수 있다.
  // useRef로는 mount를 알 수 없으므로 state로 들고 있어, 생기는 순간 effect가 다시 돌게 한다.
  const [sentinel, setSentinel] = useState<HTMLElement | null>(null);
  // viewport가 아니라 패널의 스크롤 칸을 기준으로 본다. 첫 페이지가 패널을 못 채워도 끝없이 받지 않는다.
  const [scroller, setScroller] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen || !onLoadMore || !hasMore) return;
    if (!sentinel || !scroller) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !isLoading) onLoadMore();
        }
      },
      { root: scroller, rootMargin: "0px 0px 80px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [isOpen, onLoadMore, hasMore, isLoading, sentinel, scroller]);

  return { setSentinel, setScroller, isActive: Boolean(onLoadMore) && hasMore };
}
