import { forwardRef, useLayoutEffect, useRef, type RefObject } from "react";

import { Button } from "@/components/button";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useMessages } from "@/locale/context";

import { Table } from "./table";
import type { TableProps } from "./types";

export interface InfiniteTableProps<T> extends Omit<TableProps<T>, "scrollEndSlot"> {
  /** 더 불러올 행이 있는지. */
  hasNextPage: boolean;
  /** 다음 행을 불러오는 중인지. 끝날 때까지 다시 요청하지 않는다. 전체 재조회는 `isFetching`으로 알린다. */
  isFetchingNextPage: boolean;
  /** 스크롤이 끝에 가까워지면 호출한다. 받은 행은 `data` 뒤에 붙인다. */
  onLoadMore: () => void;
  /** 검색 조건처럼 목록을 처음부터 다시 보게 하는 값. 바뀌면 스크롤을 맨 위로 올린다. */
  scrollResetKey?: string | number;
}

interface LoadMoreProps {
  scrollRef: RefObject<HTMLDivElement | null>;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  errorMessage?: string;
  onRetry?: () => void;
}

/** 마지막 행 아래의 감지 요소와 상태. 행이 처음 생길 때 함께 마운트돼야 감지가 시작된다. */
function LoadMore({ scrollRef, hasNextPage, isFetchingNextPage, onLoadMore, errorMessage, onRetry }: LoadMoreProps) {
  const messages = useMessages();
  const hasError = errorMessage !== undefined && !isFetchingNextPage;
  const { sentinelRef } = useInfiniteScroll({
    onLoadMore,
    hasMore: hasNextPage,
    isFetching: isFetchingNextPage,
    scrollElementRef: scrollRef,
    // 실패한 뒤에도 감지하면 화면 끝에 머무는 동안 요청이 되풀이된다.
    enabled: !hasError,
  });
  return (
    <div ref={sentinelRef} className="min-h-px">
      {isFetchingNextPage && (
        <div role="status" className="flex justify-center p-3">
          <LoadingSpinner message={messages.loadingMore} className="min-h-0" />
        </div>
      )}
      {hasError && (
        <div className="flex flex-wrap items-center justify-center gap-3 p-3 text-sm">
          <p role="alert" className="text-fg-danger">{errorMessage}</p>
          {onRetry && <Button size="mini" variant="secondary" onClick={onRetry}>{messages.retry}</Button>}
        </div>
      )}
    </div>
  );
}

/**
 * InfiniteTable — 끝까지 내리면 다음 행을 불러오는 Table.
 * 조회는 호출부가 맡는다. 행이 늘어도 느려지지 않게 화면에 보이는 행만 그린다.
 */
export const InfiniteTable = forwardRef<HTMLDivElement, InfiniteTableProps<unknown>>((props, ref) => {
  const {
    hasNextPage,
    isFetchingNextPage,
    onLoadMore,
    scrollResetKey,
    scrollRef: externalScrollRef,
    height = 500,
    virtualized = true,
    errorMessage,
    onRetry,
    ...rest
  } = props;
  const internalScrollRef = useRef<HTMLDivElement>(null);
  const scrollRef = externalScrollRef ?? internalScrollRef;

  const previousResetKey = useRef(scrollResetKey);
  useLayoutEffect(() => {
    if (previousResetKey.current === scrollResetKey) return;
    previousResetKey.current = scrollResetKey;
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [scrollResetKey, scrollRef]);

  return (
    <Table
      ref={ref}
      {...rest}
      height={height}
      virtualized={virtualized}
      scrollRef={scrollRef}
      errorMessage={errorMessage}
      onRetry={onRetry}
      scrollEndSlot={
        <LoadMore
          scrollRef={scrollRef}
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          onLoadMore={onLoadMore}
          errorMessage={errorMessage}
          onRetry={onRetry}
        />
      }
    />
  );
}) as <T>(props: InfiniteTableProps<T> & { ref?: React.ForwardedRef<HTMLDivElement> }) => React.ReactElement;

(InfiniteTable as unknown as { displayName: string }).displayName = "InfiniteTable";
