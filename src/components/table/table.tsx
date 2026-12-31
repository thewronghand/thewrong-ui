import { DndContext, closestCenter, type Modifier } from "@dnd-kit/core";
import { forwardRef, useCallback, useRef } from "react";

import { slot } from "@/components/_shared/slot";
import { LoadingSpinner } from "@/components/loading-spinner";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { FetchingOverlay } from "./components/FetchingOverlay";
import { TableBody } from "./components/TableBody";
import { TableHead } from "./components/TableHead";
import { TableStatus } from "./components/TableStatus";
import { useDisplaySort } from "./hooks/useDisplaySort";
import { useElementHeight } from "./hooks/useElementHeight";
import { useTableColumns } from "./hooks/useTableColumns";
import { getRowPlacement, useTableRows } from "./hooks/useTableRows";
import { useTableSelection } from "./hooks/useTableSelection";
import type { TableProps } from "./types";
import {
  getContainerStyle,
  getTableBaseClasses,
  getTableSizeClasses,
  getTableVariantClasses,
} from "./utils";

const NO_COLLAPSED_GROUPS: string[] = [];

/**
 * 헤더 리오더 드래그 제한 modifier.
 *
 * useSortable이 드래그 중인 <th>에 transform: translate를 거는데, 헤더를 가로 스크롤
 * 컨테이너 밖(특히 오른쪽 빈 영역)으로 끌면 transform된 셀이 테이블 scrollWidth를
 * 무한정 늘려 가로 스크롤이 끝없이 확장된다. 그래서 (1) 세로 이동 제거, (2) 가로
 * 이동을 드래그 시작 시점의 컨테이너 가시 영역 안으로 clamp 해서 셀이 컨테이너를
 * 벗어나지 못하게 막는다. @dnd-kit/modifiers 미설치라 직접 구현.
 */
const restrictHeaderDrag: Modifier = ({
  transform,
  draggingNodeRect,
  containerNodeRect,
}) => {
  // 세로 고정.
  const next = { ...transform, y: 0 };
  if (!draggingNodeRect || !containerNodeRect) return next;

  // 드래그 중인 셀이 컨테이너 좌/우 경계를 넘지 않도록 x를 clamp.
  const minX = containerNodeRect.left - draggingNodeRect.left;
  const maxX = containerNodeRect.right - draggingNodeRect.right;
  next.x = Math.min(Math.max(next.x, minX), maxX);
  return next;
};

interface NoRowsProps extends Pick<TableProps<unknown>, "emptyMessage" | "errorMessage" | "onRetry"> {
  loading: boolean;
  /** 필터가 있어 헤더가 남아 있으면 그 아래 남은 높이만 쓴다. */
  belowHeader: boolean;
}

/** 그릴 행이 없을 때 스크롤 영역에 보이는 것. 불러오는 중, 결과 없음, 조회 실패를 가른다. */
function NoRows({ loading, belowHeader, emptyMessage, errorMessage, onRetry }: NoRowsProps) {
  const messages = useMessages();
  if (loading)
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <LoadingSpinner className="min-h-0" />
      </div>
    );
  return (
    <TableStatus
      emptyMessage={emptyMessage ?? messages.noData}
      errorMessage={errorMessage}
      onRetry={onRetry}
      className={belowHeader ? "sticky left-0 h-auto w-full flex-1" : undefined}
    />
  );
}

/** 표 아래의 전체 개수. `footerSlot`이 없을 때만 그린다. */
function TotalCount({ total }: { total?: number }) {
  const messages = useMessages();
  if (total === undefined) return null;
  return (
    <div {...slot("table-footer")} className="flex justify-end shrink-0 text-sm text-fg-muted">
      <span>{messages.totalCount(total)}</span>
    </div>
  );
}

/**
 * Table — 코어 테이블. 헤더(정렬/리사이즈/grip 드래그) + 본문(스트라이프/선택/sticky) + 컬럼 프리셋.
 *
 * 페이지네이션이 없는 조회 API 또는 페이지네이션 영역을 별도로 렌더하는 경우 사용.
 * PaginatedTable은 이 컴포넌트를 wrap해서 footer(Pagination/PageJump/PageSize)를 추가.
 * 클라이언트 정렬은 전달된 현재 페이지 데이터만 정렬한다. 서버 페이지네이션이면 serverSideSorting을 사용하고,
 * 정렬 변경 시 페이지 초기화는 호출부에서 처리한다.
 * 컬럼 너비 합이 컨테이너보다 작아 열이 늘어나면 브라우저가 남는 폭을 재분배하므로 드래그 이동량과 화면 변화량이 비례하지 않는다. 컬럼 합을 컨테이너 이상으로 지정한다(여백 컬럼이 필요하면 AccordionTable을 쓴다 — Table에는 여백 컬럼 옵션이 없다).
 */
// forwardRef 내부는 unknown으로 받고 외부에는 제네릭 시그니처를 노출한다.
export const Table = forwardRef<HTMLDivElement, TableProps<unknown>>(
  (props: TableProps<unknown>, ref: React.ForwardedRef<HTMLDivElement>) => {
    const messages = useMessages();
    const {
      data,
      columns,
      columnGroups,
      collapsedGroupKeys,
      defaultCollapsedGroupKeys = NO_COLLAPSED_GROUPS,
      onCollapsedGroupKeysChange,
      showHeaderFilters = false,
      virtualized = false,
      scrollRef,
      scrollEndSlot,
      rowHeight,
      loading = false,
      isFetching = false,
      emptyMessage,
      errorMessage,
      onRetry,
      onRowClick,
      selectedRows,
      onRowSelect,
      enableRowSelection = false,
      enableSelectAll = false,
      rowCompare,
      getRowId,
      enableSorting = false,
      sortCycle = "tri",
      formatSortLabel,
      serverSideSorting = false,
      onSortChange,
      initialSort,
      sort: controlledSort,
      variant = "default",
      size = "medium",
      stickyHeader = true,
      height,
      maxHeight,
      storageKey,
      columnState,
      fillEmptyRows = true,
      totalElements,
      footerSlot,
      className = "",
      "data-testid": testId,
      ...restProps
    } = props;

    const { displayData, ...sorting } = useDisplaySort({
      data,
      columns,
      enableSorting,
      sortCycle,
      formatSortLabel,
      serverSideSorting,
      onSortChange,
      initialSort,
      sort: controlledSort,
    });

    const tableRef = useRef<HTMLTableElement>(null);
    const theadRef = useRef<HTMLTableSectionElement>(null);
    const tbodyRef = useRef<HTMLTableSectionElement>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const setScrollContainer = useCallback(
      (node: HTMLDivElement | null) => {
        scrollContainerRef.current = node;
        if (scrollRef) scrollRef.current = node;
      },
      [scrollRef],
    );

    // 처음 불러오는 중에는 받아 둔 행이 있어도 그리지 않는다.
    const hasRows = displayData.length > 0 && !loading;

    const layout = useTableColumns({
      columns,
      columnGroups,
      collapsedGroupKeys,
      defaultCollapsedGroupKeys,
      onCollapsedGroupKeysChange,
      showHeaderFilters,
      storageKey,
      columnState,
      hasSelection: enableRowSelection && enableSelectAll,
      hasRows,
      tableRef,
      theadRef,
    });
    const { hasHeaderFilters } = layout;

    const rowsLayout = useTableRows({
      rows: displayData,
      hasRows,
      placement: getRowPlacement(virtualized, fillEmptyRows),
      rowHeight,
      headerRowCount: layout.headerRowCount,
      visibleColumns: layout.visibleColumns,
      scrollContainerRef,
      theadRef,
      tbodyRef,
    });

    // 필터를 고치는 동안 다시 불러와도 입력이 흐려지지 않게 헤더 아래만 덮는다.
    const overlayTop = useElementHeight(theadRef, hasHeaderFilters);

    const selection = useTableSelection({
      rows: displayData,
      selectedRows,
      onRowSelect,
      enableRowSelection,
      enableSelectAll,
      rowCompare,
      getRowId,
      scrollContainerRef,
    });

    const containerStyle = getContainerStyle(height, maxHeight);

    if (loading && !hasHeaderFilters) {
      return (
        <div
          ref={ref}
          className={cn("flex items-center justify-center p-8 flex-1", className)}
          style={containerStyle}
          data-testid={testId}
          {...restProps}
        >
          <LoadingSpinner className="min-h-0" />
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(
          "isolate relative flex flex-col min-h-0 gap-4 md:gap-5 xl:gap-6",
          className,
        )}
        style={containerStyle}
        data-testid={testId}
        {...restProps}
      >
        <div
          ref={layout.measureRef}
          className="absolute invisible whitespace-nowrap"
          style={{ top: "-9999px", left: "-9999px" }}
        />

        <div className="flex flex-1 flex-col min-h-0 gap-4 md:gap-5 xl:gap-6">
          {/* overlay와 scroll-container를 한 relative wrapper로 묶어 overlay의 inset-0가 footer를 포함하지 않게 분리. */}
          <div className="relative flex flex-1 flex-col min-h-0">
            <FetchingOverlay isFetching={isFetching} top={overlayTop} />
            <div
              ref={setScrollContainer}
              // 행에 누를 것이 없어도 키보드로 내린다. Safari는 넘치는 영역에 저절로 포커스를 주지 않는다.
              // 안쪽 링은 행에 가려지므로 윤곽선으로 그린다.
              {...(virtualized ? { tabIndex: 0, role: "group", "aria-label": messages.tableScrollArea } : {})}
              className={cn(
                "ui-scrollbar overflow-auto flex-1 bg-bg-page focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-primary",
                hasHeaderFilters && !hasRows && "flex flex-col",
              )}
            >
              {(hasRows || hasHeaderFilters) && (
                <DndContext
                  {...layout.reorder}
                  collisionDetection={closestCenter}
                  modifiers={[restrictHeaderDrag]}
                >
                  <table
                    {...slot("table", { variant, size })}
                    ref={tableRef}
                    className={cn(
                      getTableBaseClasses(),
                      getTableVariantClasses(variant),
                      getTableSizeClasses(size),
                      "shrink-0",
                    )}
                    aria-rowcount={rowsLayout.ariaRowCount}
                    style={{
                      tableLayout: "fixed",
                      minWidth: "100%",
                      width: `${layout.totalWidth}px`,
                    }}
                  >
                    <colgroup>
                      {layout.lanes.map((lane) => (
                        <col
                          key={lane.key}
                          // 너비를 끄는 동안 이 키로 찾아 폭을 바꾼다.
                          data-col-key={lane.kind === "data" ? lane.column.key : undefined}
                          style={{ width: lane.width }}
                        />
                      ))}
                    </colgroup>
                    <TableHead
                      theadRef={theadRef}
                      stickyHeader={stickyHeader}
                      layout={layout}
                      sorting={sorting}
                      selection={selection}
                    />
                    <TableBody
                      tbodyRef={tbodyRef}
                      lanes={layout.lanes}
                      rows={rowsLayout}
                      rowHeight={rowHeight}
                      selection={selection}
                      onRowClick={onRowClick}
                    />
                  </table>
                </DndContext>
              )}
              {!hasRows && (
                <NoRows
                  loading={loading}
                  belowHeader={hasHeaderFilters}
                  emptyMessage={emptyMessage}
                  errorMessage={errorMessage}
                  onRetry={onRetry}
                />
              )}
              {hasRows && scrollEndSlot && <div className="sticky left-0 w-full">{scrollEndSlot}</div>}
            </div>
          </div>

          {footerSlot ?? <TotalCount total={totalElements} />}
        </div>
      </div>
    );
  },
) as <T>(
  props: TableProps<T> & { ref?: React.ForwardedRef<HTMLDivElement> },
) => React.ReactElement;

(Table as unknown as { displayName: string }).displayName = "Table";
