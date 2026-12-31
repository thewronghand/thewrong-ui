import {
  DndContext,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ChevronRight } from "@/components/_shared/icons";
import {
  Fragment,
  forwardRef,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { inertProps } from "@/components/_shared/inert";
import { slot } from "@/components/_shared/slot";
import { Checkbox } from "@/components/checkbox";
import { LoadingSpinner } from "@/components/loading-spinner";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { ColumnResizeHandle } from "./components/ColumnResizeHandle";
import { FetchingOverlay } from "./components/FetchingOverlay";
import { PaginationFooter } from "./components/PaginationFooter";
import { SortableHeaderCell } from "./components/SortableHeaderCell";
import { TableStatus } from "./components/TableStatus";
import { useColumnResize } from "./hooks/useColumnResize";
import { useDisplaySort } from "./hooks/useDisplaySort";
import { useFillEmptyRows } from "./hooks/useFillEmptyRows";
import { useHeaderReorder } from "./hooks/useHeaderReorder";
import { useRowSelection } from "./hooks/useRowSelection";
import { useShownColumns } from "./hooks/useShownColumns";
import { useStickyColumns } from "./hooks/useStickyColumns";
import type { PaginatedTableProps, TableColumn } from "./types";
import {
  getCellContent,
  getCellStyle,
  getColumnAlignClasses,
  getContainerStyle,
  getHoverableRowClasses,
  getSelectedRowClasses,
  getStickyCellClasses,
  getStickyHeaderCellClasses,
  getStripedRowClasses,
  getTableBaseClasses,
  getTableCellClasses,
  getTableHeaderCellClasses,
  getTableHeaderClasses,
  getTableSizeClasses,
  getTableVariantClasses,
} from "./utils";

const TOGGLE_COL_WIDTH = 36;
/** 체크박스와 화살표의 칸은 폭이 고정이라, 좌우 여백이 `size`를 따르면 큰 표에서 내용이 넘친다. */
const CONTROL_CELL = "border-r-0 px-3";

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

  const expandableEnabled = Boolean(expandable);
  const stickyDetail = expandable?.stickyDetail ?? true;

  const { displayData, canSort, sortState, renderSortHeader } = useDisplaySort({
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
  const [scrollContainerWidth, setScrollContainerWidth] = useState(0);

  const columnStateEnabled = Boolean(columnState);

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

  const baseClasses = getTableBaseClasses();
  const variantClasses = getTableVariantClasses(variant);
  const sizeClasses = getTableSizeClasses(size);

  const containerStyle = getContainerStyle(height, maxHeight);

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
    deps: [displayData, visibleColumns],
  });

  // sticky 디테일 패널은 컨테이너 클라이언트 폭 기준으로 그려야 가로스크롤 시 viewport에 고정된다.
  useLayoutEffect(() => {
    if (!stickyDetail || !expandableEnabled) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    const measure = () => {
      setScrollContainerWidth((prev) =>
        prev === container.clientWidth ? prev : container.clientWidth,
      );
    };
    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(container);
    return () => ro.disconnect();
  }, [stickyDetail, expandableEnabled]);

  const stickyStyle = useStickyColumns({
    keys: visibleColumns.filter((column) => column.sticky).map((column) => column.key),
    tableRef,
    theadRef,
    enabled: !loading && displayData.length > 0,
  });

  const { isRowSelected, isAllSelected, toggleAll } = useRowSelection({
    rows: displayData,
    selectedRows,
    onRowSelect,
    enableRowSelection,
    enableSelectAll,
    rowCompare,
  });

  const getRowClasses = (row: unknown, index: number) => {
    const classes: string[] = [getStripedRowClasses(index)];
    if (isRowSelected(row)) classes.push(getSelectedRowClasses());
    if (onRowClick || expandableEnabled) classes.push(getHoverableRowClasses());
    return cn(classes);
  };

  const showFooter =
    Boolean(onPageSizeChange) ||
    totalElements !== undefined ||
    (typeof totalPages === "number" && totalPages > 0);

  const handleRowToggle = (row: unknown) => {
    if (!expandable) return;
    expandable.onToggle(expandable.getRowId(row));
  };

  const handleRowKeyDown = (
    e: KeyboardEvent<HTMLTableRowElement>,
    row: unknown,
  ) => {
    if (!expandableEnabled) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      handleRowToggle(row);
    }
  };

  const expandedColSpan =
    (enableRowSelection && enableSelectAll ? 1 : 0) +
    (expandableEnabled ? 1 : 0) +
    visibleColumns.length +
    1; // 우측 더미 col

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
                  className={cn(baseClasses, variantClasses, sizeClasses)}
                  style={{ tableLayout: "fixed", minWidth: "100%", width: "100%" }}
                >
                  <colgroup>
                    {enableRowSelection && enableSelectAll && (
                      <col style={{ width: "48px" }} />
                    )}
                    {expandableEnabled && (
                      <col style={{ width: `${TOGGLE_COL_WIDTH}px` }} />
                    )}
                    {visibleColumns.map((column) => (
                      <col
                        key={column.key}
                        data-col-key={column.key}
                        style={{
                          width: getColumnWidth(column.key, column.width),
                        }}
                      />
                    ))}
                    <col style={{ width: "100%" }} />
                  </colgroup>
                  <thead
                    {...slot("table-header")}
                    ref={theadRef}
                    className={getTableHeaderClasses()}
                    style={{
                      position: stickyHeader ? "sticky" : "relative",
                      top: stickyHeader ? 0 : undefined,
                      zIndex: stickyHeader ? 20 : undefined,
                    }}
                  >
                    <tr>
                      {enableRowSelection && enableSelectAll && (
                        <th
                          {...slot("table-header-cell")}
                          className={cn(
                            getTableHeaderCellClasses(),
                            getColumnAlignClasses("center"),
                            "border-r-0 w-12",
                          )}
                        >
                          <Checkbox.Circle
                            id="accordion-table-select-all"
                            size={20}
                            checked={isAllSelected}
                            onCheckedChange={toggleAll}
                          />
                        </th>
                      )}
                      {expandableEnabled && (
                        <th
                          {...slot("table-header-cell")}
                          aria-hidden="true"
                          className={cn(getTableHeaderCellClasses(), "border-r-0")}
                          style={{ width: `${TOGGLE_COL_WIDTH}px` }}
                        />
                      )}
                      <SortableContext
                        items={visibleColumns.map((c) => c.key)}
                        strategy={horizontalListSortingStrategy}
                      >
                        {visibleColumns.map((column) => {
                          const dragDisabled =
                            !columnStateEnabled || column.excludeFromPreset === true;
                          return (
                            <SortableHeaderCell
                              key={column.key}
                              id={column.key}
                              disabled={dragDisabled}
                              as="th"
                              aria-sort={sortState(column)}
                              hasSortButton={canSort(column)}
                              stickyKey={column.sticky ? column.key : undefined}
                              className={cn(
                                getTableHeaderCellClasses(),
                                getColumnAlignClasses("center"),
                                "relative",
                                column.sticky && getStickyHeaderCellClasses(),
                                column.hideOnMobile && "hidden md:table-cell",
                              )}
                              style={{
                                ...stickyStyle(column.key),
                                width: getColumnWidth(column.key, column.width),
                                minWidth: column.minWidth || 50,
                              }}
                            >
                              <div className="flex items-center justify-center w-full pr-1 select-none">
                                {renderSortHeader(column)}
                              </div>
                              {/* 시스템 컬럼은 위치 고정 + 프리셋 셀렉터 비노출 — 리사이즈도 막아 일관성 유지. */}
                              {column.excludeFromPreset !== true && (
                                <ColumnResizeHandle
                                  className="w-4 hover:bg-primary-indicator/30 active:bg-primary-indicator/50"
                                  onResizeStart={(event) => handleResizeMouseDown(column.key, event)}
                                />
                              )}
                            </SortableHeaderCell>
                          );
                        })}
                      </SortableContext>
                      <th
                        {...slot("table-header-cell")}
                        aria-hidden="true"
                        className="bg-bg-table-header border-b border-l border-border-table-header"
                      />
                    </tr>
                  </thead>
                  <tbody ref={tbodyRef}>
                    {displayData.map((row, index) => {
                      const isSelected = isRowSelected(row);
                      const rowId = expandable
                        ? expandable.getRowId(row)
                        : undefined;
                      const isExpanded = expandable
                        ? expandable.expandedIds.has(rowId as ExpandedRowId)
                        : false;

                      return (
                        <Fragment key={index}>
                          <tr
                            {...slot("table-row", { selected: isSelected, interactive: Boolean(onRowClick) || expandableEnabled, empty: false })}
                            className={getRowClasses(row, index)}
                            onClick={(e) => {
                              // 셀 안의 인터랙티브 자식(button/a/input/select/textarea/label) 클릭은
                              // 자기 핸들러만 발화하고 행 토글은 유발하지 않게 가드. 컬럼별 stopPropagation
                              // 누락에 대비한 컴포넌트 레벨 안전망.
                              // 단, currentTarget(tr 자기 자신)에 `role="button"`이 있어 그 자체가
                              // 인터랙티브로 잡히는 경우는 제외. 자식 안에서만 검사.
                              const target = e.target as HTMLElement;
                              if (target !== e.currentTarget) {
                                const interactive = target.closest(
                                  "button, a, input, select, textarea, label",
                                );
                                if (interactive && e.currentTarget.contains(interactive)) {
                                  return;
                                }
                              }
                              onRowClick?.(row, index);
                              if (expandableEnabled) handleRowToggle(row);
                            }}
                            onKeyDown={(e) => handleRowKeyDown(e, row)}
                            tabIndex={expandableEnabled ? 0 : undefined}
                            role={expandableEnabled ? "button" : undefined}
                            aria-expanded={
                              expandableEnabled ? isExpanded : undefined
                            }
                            style={
                              rowHeight ? { height: `${rowHeight}px` } : undefined
                            }
                          >
                            {enableRowSelection && enableSelectAll && (
                              <td
                                {...slot("table-cell")}
                                className={cn(
                                  getTableCellClasses(),
                                  getColumnAlignClasses("center"),
                                  CONTROL_CELL,
                                  "w-12",
                                )}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Checkbox.Circle
                                  size={20}
                                  checked={isSelected}
                                  onCheckedChange={(checked) =>
                                    onRowSelect?.(row, checked)
                                  }
                                />
                              </td>
                            )}
                            {expandableEnabled && (
                              <td
                                {...slot("table-cell")}
                                className={cn(
                                  getTableCellClasses(),
                                  getColumnAlignClasses("center"),
                                  CONTROL_CELL,
                                )}
                                style={{ width: `${TOGGLE_COL_WIDTH}px` }}
                              >
                                <ChevronRight
                                  aria-hidden="true"
                                  className={cn(
                                    "mx-auto h-4 w-4 text-fg-muted hover:text-fg-default transition-transform duration-control",
                                    isExpanded && "rotate-90",
                                  )}
                                />
                              </td>
                            )}
                            {visibleColumns.map((column, colIndex) => {
                              const isLastColumn =
                                colIndex === visibleColumns.length - 1 &&
                                !enableRowSelection;

                              return (
                                <td
                                  key={column.key}
                                  {...slot("table-cell")}
                                  className={cn(
                                    getTableCellClasses(),
                                    getColumnAlignClasses(column.align),
                                    isLastColumn && "border-r-0",
                                    column.sticky && getStickyCellClasses(),
                                    column.hideOnMobile && "hidden md:table-cell",
                                  )}
                                  style={{
                                    ...stickyStyle(column.key),
                                    ...getCellStyle(column, getColumnWidth(column.key, column.width), rowHeight),
                                  }}
                                >
                                  {getCellContent(column, row)}
                                </td>
                              );
                            })}
                            <td
                              {...slot("table-cell")}
                              aria-hidden="true"
                              className="border-b border-l border-border-table-cell bg-transparent"
                            />
                          </tr>
                          {expandableEnabled && (
                            <tr
                              data-expanded-row
                              className="bg-bg-surface"
                            >
                              {/*
                                펼침 패널이 가로스크롤에 따라오려면 sticky가 overflow:hidden 안에
                                갇히면 안 된다. td 안에 width를 viewport(= scrollContainer.clientWidth)
                                로 고정한 sticky 래퍼를 두고, 그 안에서 grid 0fr↔1fr 트릭으로 펼침을
                                표현. Collapsible 컴포넌트는 inner overflow:hidden 때문에 sticky가
                                먹지 않아 우회.
                              */}
                              <td
                                colSpan={expandedColSpan}
                                className="p-0 border-b border-border-table-cell text-fg-default"
                              >
                                <div
                                  className={
                                    stickyDetail ? "sticky left-0" : undefined
                                  }
                                  style={
                                    stickyDetail && scrollContainerWidth > 0
                                      ? { width: `${scrollContainerWidth}px` }
                                      : undefined
                                  }
                                >
                                  <div
                                    className="grid transition-[grid-template-rows,opacity] duration-control ease-out"
                                    style={{
                                      gridTemplateRows: isExpanded ? "1fr" : "0fr",
                                      opacity: isExpanded ? 1 : 0,
                                    }}
                                    aria-hidden={!isExpanded}
                                    {...inertProps(!isExpanded)}
                                  >
                                    <div className="overflow-hidden">
                                      {expandable!.renderRow(row)}
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                    {fillEmptyRows &&
                      Array.from({ length: emptyRowCount }).map((_, i) => {
                        const stripeIndex = displayData.length + i;
                        const fillerHeight =
                          rowHeight ?? measuredRowHeight ?? undefined;
                        return (
                          <tr
                            key={`empty-${i}`}
                            {...slot("table-row", { selected: false, interactive: false, empty: true })}
                            data-empty-row
                            aria-hidden="true"
                            className={getStripedRowClasses(stripeIndex)}
                            style={
                              fillerHeight
                                ? { height: `${fillerHeight}px` }
                                : undefined
                            }
                          >
                            {enableRowSelection && enableSelectAll && (
                              <td
                                {...slot("table-cell")}
                                className={cn(getTableCellClasses(), "border-r-0 w-12")}
                                style={
                                  fillerHeight
                                    ? { height: `${fillerHeight}px` }
                                    : undefined
                                }
                              />
                            )}
                            {expandableEnabled && (
                              <td
                                {...slot("table-cell")}
                                className={cn(getTableCellClasses(), "border-r-0")}
                                style={{
                                  width: `${TOGGLE_COL_WIDTH}px`,
                                  ...(fillerHeight
                                    ? { height: `${fillerHeight}px` }
                                    : {}),
                                }}
                              />
                            )}
                            {visibleColumns.map((column, colIndex) => {
                              const isLastColumn =
                                colIndex === visibleColumns.length - 1 &&
                                !enableRowSelection;
                              return (
                                <td
                                  key={column.key}
                                  {...slot("table-cell")}
                                  className={cn(
                                    getTableCellClasses(),
                                    isLastColumn && "border-r-0",
                                    column.hideOnMobile && "hidden md:table-cell",
                                  )}
                                  style={{
                                    width: getColumnWidth(
                                      column.key,
                                      column.width,
                                    ),
                                    minWidth: column.minWidth || 50,
                                    ...(fillerHeight
                                      ? { height: `${fillerHeight}px` }
                                      : {}),
                                  }}
                                />
                              );
                            })}
                            <td
                              {...slot("table-cell")}
                              aria-hidden="true"
                              className="border-b border-l border-border-table-cell bg-transparent"
                              style={
                                fillerHeight
                                  ? { height: `${fillerHeight}px` }
                                  : undefined
                              }
                            />
                          </tr>
                        );
                      })}
                  </tbody>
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
