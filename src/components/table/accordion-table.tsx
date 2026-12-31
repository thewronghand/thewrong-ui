import { DndContext, closestCenter } from "@dnd-kit/core";
import { forwardRef, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";

import { slot } from "@/components/_shared/slot";
import { LoadingSpinner } from "@/components/loading-spinner";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { buildAccordionLanes } from "./accordion-lanes";
import { AccordionBody } from "./components/AccordionBody";
import { AccordionHead } from "./components/AccordionHead";
import { FetchingOverlay } from "./components/FetchingOverlay";
import { PaginationFooter } from "./components/PaginationFooter";
import { TableStatus } from "./components/TableStatus";
import { useColumnResize } from "./hooks/useColumnResize";
import { useDisplaySort } from "./hooks/useDisplaySort";
import { useFillEmptyRows } from "./hooks/useFillEmptyRows";
import { useHeaderReorder } from "./hooks/useHeaderReorder";
import { useRowSelection } from "./hooks/useRowSelection";
import { useShownColumns } from "./hooks/useShownColumns";
import { useStickyColumns } from "./hooks/useStickyColumns";
import type { PaginatedTableProps, TableColumn } from "./types";
import { getContainerStyle, getTableBaseClasses, getTableSizeClasses, getTableVariantClasses } from "./utils";

export type ExpandedRowId = string | number;

export interface AccordionExpandable<T> {
  /**
   * 펼친 행 안에 그릴 콘텐츠.
   * 접힌 동안 안쪽은 `inert`라 포커스가 들어가지 않는다. 안쪽의 버튼으로 접으면 포커스가 `body`로 빠지므로, 접을 때 앱이 바깥의 요소로 옮긴다.
   */
  renderRow: (row: T) => ReactNode;
  /** 현재 펼쳐진 행 id 집합 */
  expandedIds: Set<ExpandedRowId>;
  /**
   * 토글 콜백. single/multiple 동작은 호출부에서 결정 — 컴포넌트는 단순히 행 토글 의도만 전달한다.
   * - multiple: `setExpanded(prev => prev.has(id) ? new Set([...prev].filter(x => x !== id)) : new Set([...prev, id]))`
   * - single: `setExpanded(prev => prev.has(id) ? new Set() : new Set([id]))`
   */
  onToggle: (id: ExpandedRowId) => void;
  /** 행 → 안정 식별자 */
  getRowId: (row: T) => ExpandedRowId;
  /**
   * 펼침 콘텐츠가 가로스크롤에 따라 좌측에 sticky 하게 따라오게 할지 여부.
   * @default true
   */
  stickyDetail?: boolean;
}

export interface AccordionTableProps<T>
  extends Omit<
    PaginatedTableProps<T>,
    | "collapsedGroupKeys"
    | "defaultCollapsedGroupKeys"
    | "onCollapsedGroupKeysChange"
    | "showHeaderFilters"
    | "virtualized"
    | "scrollRef"
    | "scrollEndSlot"
  > {
  /**
   * 행 펼침 설정. 미지정 시 PaginatedTable과 동일하게 동작 (토글 컬럼/펼침 행 없음).
   */
  expandable?: AccordionExpandable<T>;
}

/**
 * 스크롤 영역의 안쪽 폭(px)을 따라간다.
 * `isShown`은 표가 그려져 있는지다. 로딩을 오가면 스크롤 영역이 새 요소가 되므로 다시 잰다.
 */
function useClientWidth(ref: RefObject<HTMLElement | null>, { enabled, isShown }: { enabled: boolean; isShown: boolean }): number {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!enabled || !isShown || !element) return;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, enabled, isShown]);
  return width;
}

// PaginatedTable과 동일한 forwardRef + 제네릭 우회 패턴.
// React forwardRef는 제네릭 타입을 보존하지 못해 본문에서는 unknown으로 받고 외부 export 시
// 제네릭 시그니처(파일 끝 `as <T>(...)` cast)로 다시 잡는다.
 
/**
 * 행을 펼쳐 상세를 보는 테이블. `PaginatedTable`의 props에 `expandable`을 더 받는다.
 * 펼친 행은 `expandable.expandedIds`로 호출부가 관리하고, 콘텐츠는 `renderRow`에서 그린다.
 */
export const AccordionTable = forwardRef<
  HTMLDivElement,
  AccordionTableProps<unknown>
>((props: AccordionTableProps<unknown>, ref: React.ForwardedRef<HTMLDivElement>) => {
  const messages = useMessages();
  const {
    data,
    columns,
    rowHeight,
    loading = false,
    isFetching,
    emptyMessage,
    errorMessage,
    onRetry,
    onRowClick,
    selectedRows,
    onRowSelect,
    enableRowSelection = false,
    enableSelectAll = false,
    rowCompare,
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
    currentPage,
    totalPages,
    onPageChange,
    pageSize,
    pageSizeOptions,
    onPageSizeChange,
    totalElements,
    storageKey,
    columnState,
    fillEmptyRows = true,
    hasPreviousPage,
    hasNextPage,
    showTotalCount,
    enablePageJump,
    enableKeyboardPagination,
    expandable,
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
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const theadRef = useRef<HTMLTableSectionElement>(null);
  const tbodyRef = useRef<HTMLTableSectionElement>(null);

  // 시스템 컬럼 자리에는 다른 컬럼이 끼어들지 못한다.
  const { sensors: dragSensors, onDragEnd: handleHeaderDragEnd } = useHeaderReorder(
    columnState,
    (key) => columns.find((column) => column.key === key)?.excludeFromPreset === true,
  );

  const shownColumns = useShownColumns(columns);
  const visibleColumns = useMemo(() => {
    if (!columnState) return shownColumns;

    const columnMap = new Map(shownColumns.map((col) => [col.key, col]));
    const hiddenSet = new Set(columnState.hiddenColumns);

    const ordered = columnState.columnOrder
      .map((key: string) => columnMap.get(key))
      .filter((col): col is TableColumn<unknown> => Boolean(col))
      .filter((col) => !hiddenSet.has(col.key));

    return ordered;
  }, [shownColumns, columnState]);

  const {
    handleMouseDown: handleResizeMouseDown,
    getColumnWidth,
    measureRef,
  } = useColumnResize({
    columns: visibleColumns,
    tableRef,
    ...(columnState
      ? {
          controlledWidths: columnState.columnWidths,
          onColumnWidthsChange: columnState.onColumnWidthsChange,
        }
      : { storageKey }),
  });

  const containerStyle = getContainerStyle(height, maxHeight);

  const isTableShown = !loading && displayData.length > 0;

  // 펼친 행은 측정에서 제외해 평균 행 높이가 흔들리지 않게 한다.
  // 잔여 공간은 tbody 전체 높이를 빼서 펼친 행도 반영한다.
  // 펼침 토글로 인한 tbody 높이 변화는 observeTbody=true의 ResizeObserver가 잡아주므로
  // expandedIds는 effect deps에 넣지 않는다 (재구독 중복 회피).
  const { emptyRowCount, measuredRowHeight } = useFillEmptyRows({
    enabled: fillEmptyRows,
    containerRef: scrollContainerRef,
    theadRef,
    tbodyRef,
    excludeRowsSelector: "tr:not([data-empty-row]):not([data-expanded-row])",
    remainingMode: "tbody-height",
    observeTbody: true,
    deps: [displayData, visibleColumns, isTableShown],
  });

  // 펼친 내용은 스크롤 영역의 폭으로 그려야 가로로 스크롤해도 제자리에 있다.
  const isDetailSticky = expandable ? (expandable.stickyDetail ?? true) : false;
  const scrollAreaWidth = useClientWidth(scrollContainerRef, { enabled: isDetailSticky, isShown: isTableShown });

  const stickyStyle = useStickyColumns({
    keys: visibleColumns.filter((column) => column.sticky).map((column) => column.key),
    tableRef,
    theadRef,
    enabled: isTableShown,
  });

  const { isRowSelected, isAllSelected, toggleAll } = useRowSelection({
    rows: displayData,
    selectedRows,
    onRowSelect,
    enableRowSelection,
    enableSelectAll,
    rowCompare,
  });

  // 폭을 재려면 숨은 칸에 글자를 적으므로, 표를 그릴 때만 만든다.
  const lanes = !isTableShown ? [] : buildAccordionLanes({
    columns: visibleColumns,
    hasSelection: enableRowSelection && enableSelectAll,
    hasToggle: Boolean(expandable),
    hasEndLine: enableRowSelection,
    getWidth: getColumnWidth,
    getSticky: stickyStyle,
  });

  const showFooter =
    Boolean(onPageSizeChange) ||
    totalElements !== undefined ||
    (typeof totalPages === "number" && totalPages > 0);

  if (loading) {
    return (
      <div
        ref={ref}
        className={cn("flex items-center justify-center p-8 flex-1", className)}
        style={containerStyle}
        data-testid={testId}
        {...restProps}
      >
        <LoadingSpinner
          className="min-h-0"
        />
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={cn("isolate relative flex flex-col min-h-0", className)}
      style={containerStyle}
      data-testid={testId}
      {...restProps}
    >
      <div
        ref={measureRef}
        className="absolute invisible whitespace-nowrap"
        style={{ top: "-9999px", left: "-9999px" }}
      />

      <div className="flex flex-1 flex-col min-h-0">
        {/* 덮개가 아래의 페이지 이동까지 가리지 않게 스크롤 영역과 함께 묶는다. */}
        <div className="relative flex flex-1 flex-col min-h-0">
          <FetchingOverlay isFetching={Boolean(isFetching)} />
          <div
            ref={scrollContainerRef}
            className="ui-scrollbar overflow-auto flex-1 bg-bg-page"
          >
            {displayData.length === 0 ? (
              <TableStatus emptyMessage={emptyMessage ?? messages.noData} errorMessage={errorMessage} onRetry={onRetry} />
            ) : (
              <DndContext
                sensors={dragSensors}
                collisionDetection={closestCenter}
                onDragEnd={handleHeaderDragEnd}
              >
                <table
                  {...slot("table", { variant, size })}
                  ref={tableRef}
                  className={cn(getTableBaseClasses(), getTableVariantClasses(variant), getTableSizeClasses(size))}
                  style={{ tableLayout: "fixed", minWidth: "100%", width: "100%" }}
                >
                  <colgroup>
                    {lanes.map((lane) => (
                      <col
                        key={lane.key}
                        // 너비를 끄는 동안 이 키로 찾아 폭을 바꾼다.
                        data-col-key={lane.kind === "data" ? lane.column.key : undefined}
                        style={{ width: lane.width }}
                      />
                    ))}
                  </colgroup>
                  <AccordionHead
                    theadRef={theadRef}
                    stickyHeader={stickyHeader}
                    lanes={lanes}
                    canReorder={Boolean(columnState)}
                    sorting={sorting}
                    selection={{ isAllSelected, toggleAll }}
                    startResize={handleResizeMouseDown}
                  />
                  <AccordionBody
                    tbodyRef={tbodyRef}
                    lanes={lanes}
                    rows={displayData}
                    rowHeight={rowHeight}
                    filler={{ count: fillEmptyRows ? emptyRowCount : 0, height: rowHeight ?? measuredRowHeight ?? undefined }}
                    isRowSelected={isRowSelected}
                    onRowSelect={onRowSelect}
                    onRowClick={onRowClick}
                    detail={expandable && { expandable, stickyWidth: isDetailSticky ? scrollAreaWidth : undefined }}
                  />
                </table>
              </DndContext>
            )}
          </div>
        </div>

        {showFooter && (
          <div className="border-t border-border-subtle px-4 py-2 shrink-0">
            <PaginationFooter
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange}
              pageSize={pageSize}
              pageSizeOptions={pageSizeOptions}
              onPageSizeChange={onPageSizeChange}
              hasPreviousPage={hasPreviousPage}
              hasNextPage={hasNextPage}
              totalElements={totalElements}
              showTotalCount={showTotalCount}
              enablePageJump={enablePageJump}
              enableKeyboardPagination={enableKeyboardPagination}
              data-testid={testId}
            />
          </div>
        )}
      </div>
    </div>
  );
}) as <T>(
  props: AccordionTableProps<T> & { ref?: React.ForwardedRef<HTMLDivElement> },
) => React.ReactElement;

(AccordionTable as unknown as { displayName: string }).displayName =
  "AccordionTable";
