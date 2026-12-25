import { forwardRef, useMemo, useRef, useState, type ComponentPropsWithoutRef, type CSSProperties, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { LoadingSpinner } from "@/components/loading-spinner";
import { TableCheckbox } from "@/components/table-checkbox";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { TableStatus } from "./components/TableStatus";
import { useStickyColumns } from "./hooks/useStickyColumns";
import { useTableDragSelection } from "./hooks/useTableDragSelection";
import { computeRowSpans } from "./row-span-utils";
import type { TableColumn, TableSize, TableVariant } from "./types";
import {
  getColumnAlignClasses,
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

const SELECTION_COLUMN_WIDTH = 48;
const DEFAULT_COLUMN_WIDTH = 150;

export interface MergedTableProps<T> extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** 행 데이터. 묶을 행끼리 이어지도록 미리 정렬해서 준다. */
  data: T[];
  /** 컬럼 정의. 정렬(`sortable`)과 `headerFilter`는 무시한다. */
  columns: TableColumn<T>[];
  /** 세로로 합칠 컬럼의 키. 모두 `groupKey`의 같은 경계로 합친다. */
  mergeColumns: string[];
  /** 행이 속한 묶음의 키. 이어진 행의 키가 같으면 합친다. */
  groupKey: (row: T) => string;
  /** 처음 불러오는 중이면 표 대신 로딩을 보인다. */
  loading?: boolean;
  /** 다시 불러오는 중임을 표시하고 기존 행을 유지한다. */
  isFetching?: boolean;
  /** 행이 없을 때의 문구. */
  emptyMessage?: string;
  /** 조회 실패 메시지. 보여 줄 행이 없을 때 `emptyMessage` 대신 나온다. */
  errorMessage?: string;
  /** 다시 시도 버튼을 눌렀을 때. `errorMessage`와 함께 준다. */
  onRetry?: () => void;
  /** 행을 눌렀을 때. 합친 셀을 누르면 묶음의 첫 행으로 호출한다. */
  onRowClick?: (row: T, index: number) => void;
  /** 행 선택 컬럼을 보인다. */
  enableRowSelection?: boolean;
  /** 선택 컬럼의 헤더에 전체 선택을 보인다. */
  enableSelectAll?: boolean;
  /** 선택된 행. */
  selectedRows?: T[];
  /** 행 선택이 바뀌면 행마다 호출한다. 한 번에 여러 번 불릴 수 있어 이전 상태를 받아 갱신한다. */
  onRowSelect?: (row: T, selected: boolean) => void;
  /** 두 행이 같은지 비교한다. 없으면 `getRowId`로, 그것도 없으면 참조로 비교한다. */
  rowCompare?: (row1: T, row2: T) => boolean;
  /** 행의 고유 값. 주면 체크박스를 드래그해 여러 행을 고를 수 있다. */
  getRowId?: (row: T) => string | number;
  /** 선택 컬럼 앞에 둘 데이터 컬럼 수. 합친 컬럼 뒤에 두면 행마다 고른다는 것이 드러난다. @default 0 */
  selectionColumnAfter?: number;
  /** 행 높이(px). */
  rowHeight?: number;
  /** 표 영역의 높이. */
  height?: number | string;
  /** 스크롤해도 헤더를 위에 고정한다. */
  stickyHeader?: boolean;
  /** 표 모양. @default "default" */
  variant?: TableVariant;
  /** 셀 크기. @default "medium" */
  size?: TableSize;
  /** 테스트용 id. */
  "data-testid"?: string;
}

const toCssWidth = (width: number | string | undefined) => {
  const value = width ?? DEFAULT_COLUMN_WIDTH;
  return typeof value === "number" ? `${value}px` : value;
};

/**
 * MergedTable — 이어진 행의 같은 값을 세로로 합쳐 보이는 표.
 *
 * 합친 셀이 여러 행에 걸치므로 줄무늬, 빈 행 채우기, 가상화, 정렬, 너비 조절은 없다.
 * 합친 셀에 올리면 묶음 전체를, 다른 셀에 올리면 그 행만 강조한다.
 */
export const MergedTable = forwardRef<HTMLDivElement, MergedTableProps<unknown>>((props, ref) => {
  const messages = useMessages();
  const {
    data,
    columns,
    mergeColumns,
    groupKey,
    loading = false,
    isFetching = false,
    emptyMessage,
    errorMessage,
    onRetry,
    onRowClick,
    enableRowSelection = false,
    enableSelectAll = false,
    selectedRows = [],
    onRowSelect,
    rowCompare,
    getRowId,
    selectionColumnAfter = 0,
    rowHeight,
    height,
    stickyHeader = false,
    variant = "default",
    size = "medium",
    className,
    style,
    ...rest
  } = props;

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const theadRef = useRef<HTMLTableSectionElement>(null);
  // 떨어져 있는 같은 이름의 묶음이 함께 켜지지 않게 키가 아니라 첫 행 번호를 둔다.
  const [hoveredGroupStart, setHoveredGroupStart] = useState<number | null>(null);

  const rowSpans = useMemo(() => computeRowSpans(data, groupKey), [data, groupKey]);
  const visibleColumns = columns.filter((column) => !column.hidden);
  // 숨긴 컬럼이 있어도 같은 컬럼 뒤에 남도록 원래 순서로 센다.
  const selectionIndex = columns.slice(0, Math.max(0, selectionColumnAfter)).filter((column) => !column.hidden).length;
  const columnsBefore = enableRowSelection ? visibleColumns.slice(0, selectionIndex) : [];
  const columnsAfter = enableRowSelection ? visibleColumns.slice(selectionIndex) : visibleColumns;

  // 선택 막대는 행의 왼쪽 끝에 그려져, 첫 컬럼을 합치면 묶음 전체를 고른 것처럼 보인다.
  const isFirstColumnMerged = columnsBefore.concat(enableRowSelection ? [] : columnsAfter).slice(0, 1).some((column) => mergeColumns.includes(column.key));

  const hasRows = data.length > 0;
  const stickyStyle = useStickyColumns({
    keys: visibleColumns.filter((column) => column.sticky).map((column) => column.key),
    tableRef,
    theadRef,
    enabled: hasRows && !loading,
  });

  const isRowSelected = (row: unknown) =>
    enableRowSelection &&
    selectedRows.some((selected) => {
      if (rowCompare) return rowCompare(selected, row);
      return getRowId ? getRowId(selected) === getRowId(row) : selected === row;
    });
  const isAllSelected = enableRowSelection && hasRows && data.every(isRowSelected);
  const handleSelectAll = () => {
    for (const row of data) if (isRowSelected(row) === isAllSelected) onRowSelect?.(row, !isAllSelected);
  };

  const isDragSelectable = enableRowSelection && Boolean(onRowSelect) && Boolean(getRowId);
  const dragSelection = useTableDragSelection({
    rows: data,
    getRowId: getRowId ?? (() => -1),
    isSelected: isRowSelected,
    setSelected: (row, selected) => onRowSelect?.(row, selected),
    enabled: isDragSelectable,
    scrollContainerRef,
  });

  const containerStyle: CSSProperties = { height: height || undefined, ...style };

  if (loading)
    return (
      <div ref={ref} className={cn("flex flex-1 items-center justify-center p-8", className)} style={containerStyle} {...rest}>
        <LoadingSpinner className="min-h-0" />
      </div>
    );

  const renderHeaderCell = (column: TableColumn<unknown>) => {
    const sticky = stickyStyle(column.key);
    return (
      <th
        key={column.key}
        {...slot("table-header-cell")}
        scope="col"
        data-sticky-key={sticky && column.key}
        className={cn(
          getTableHeaderCellClasses(),
          getColumnAlignClasses("center"),
          sticky && getStickyHeaderCellClasses(),
          column.hideOnMobile && "hidden md:table-cell",
        )}
        style={sticky}
      >
        {column.header}
      </th>
    );
  };

  const renderCell = (column: TableColumn<unknown>, row: unknown, index: number) => {
    const { rowSpan, groupStart } = rowSpans[index];
    const isMerged = mergeColumns.includes(column.key);
    // 합친 셀은 묶음의 첫 행만 그리고 나머지 행에서는 자리를 비운다.
    if (isMerged && rowSpan === 0) return null;
    const sticky = stickyStyle(column.key);
    return (
      <td
        key={column.key}
        {...slot("table-cell")}
        rowSpan={isMerged ? rowSpan : undefined}
        onMouseEnter={isMerged ? () => setHoveredGroupStart(groupStart) : undefined}
        onMouseLeave={isMerged ? () => setHoveredGroupStart(null) : undefined}
        className={cn(
          getTableCellClasses(),
          getColumnAlignClasses(column.align),
          sticky && getStickyCellClasses(),
          // 합친 셀은 첫 행에 속해 있어, 배경을 직접 정하지 않으면 첫 행의 강조와 선택 색을 따라간다.
          isMerged && (hoveredGroupStart === groupStart ? "bg-bg-table-row-hover" : "bg-bg-table-row-even"),
          column.hideOnMobile && "hidden md:table-cell",
        )}
        style={sticky}
      >
        {column.accessor ? column.accessor(row) : ((row as Record<string, unknown>)[column.key] as ReactNode)}
      </td>
    );
  };

  return (
    <div ref={ref} className={cn("isolate relative flex min-h-0 flex-col", className)} style={containerStyle} {...rest}>
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-bg-surface/60 backdrop-blur-[2px] transition-opacity duration-(--duration-fast)",
          isFetching ? "opacity-100" : "opacity-0",
        )}
        {...(isFetching ? { role: "status", "aria-live": "polite" as const } : { "aria-hidden": true as const })}
      >
        <LoadingSpinner message="" className="min-h-0" />
      </div>
      <div ref={scrollContainerRef} className="ui-scrollbar flex-1 overflow-auto bg-bg-page">
        {!hasRows ? (
          <TableStatus emptyMessage={emptyMessage ?? messages.noData} errorMessage={errorMessage} onRetry={onRetry} />
        ) : (
          <table
            {...slot("table", { variant, size })}
            ref={tableRef}
            className={cn(getTableBaseClasses(), getTableVariantClasses(variant), getTableSizeClasses(size))}
          >
            <colgroup>
              {columnsBefore.map((column) => <col key={column.key} style={{ width: toCssWidth(column.width) }} />)}
              {enableRowSelection && <col style={{ width: SELECTION_COLUMN_WIDTH }} />}
              {columnsAfter.map((column) => <col key={column.key} style={{ width: toCssWidth(column.width) }} />)}
            </colgroup>
            <thead
              {...slot("table-header")}
              ref={theadRef}
              className={cn(getTableHeaderClasses(), stickyHeader && "sticky top-0 z-20")}
            >
              <tr>
                {columnsBefore.map(renderHeaderCell)}
                {enableRowSelection && (
                  <th {...slot("table-header-cell")} scope="col" className={cn(getTableHeaderCellClasses(), "px-0")}>
                    {enableSelectAll ? (
                      <div className="flex items-center justify-center">
                        <TableCheckbox
                          checked={isAllSelected}
                          indeterminate={!isAllSelected && data.some(isRowSelected)}
                          onCheckedChange={handleSelectAll}
                          ariaLabel={messages.selectAll}
                          focusOffsetClassName="ring-offset-bg-table-header"
                        />
                      </div>
                    ) : (
                      <span className="sr-only">{messages.select}</span>
                    )}
                  </th>
                )}
                {columnsAfter.map(renderHeaderCell)}
              </tr>
            </thead>
            <tbody>
              {data.map((row, index) => {
                const isSelected = isRowSelected(row);
                const isGroupHovered = hoveredGroupStart === rowSpans[index].groupStart;
                return (
                  <tr
                    key={getRowId ? getRowId(row) : index}
                    {...slot("table-row", { selected: isSelected, interactive: Boolean(onRowClick), empty: false })}
                    className={cn(
                      "group/table-row",
                      getStripedRowClasses(0),
                      isGroupHovered && "bg-bg-table-row-hover",
                      isSelected && getSelectedRowClasses(),
                      isSelected && isFirstColumnMerged && "shadow-none",
                      isSelected && isGroupHovered && "bg-bg-table-row-selected-hover",
                      onRowClick && getHoverableRowClasses(),
                    )}
                    onClick={() => onRowClick?.(row, index)}
                    style={rowHeight ? { height: rowHeight } : undefined}
                  >
                    {columnsBefore.map((column) => renderCell(column, row, index))}
                    {enableRowSelection && (
                      <td
                        {...slot("table-cell")}
                        className={cn(getTableCellClasses(), "relative select-none overflow-visible px-0 focus-within:z-10")}
                        onClick={(event) => event.stopPropagation()}
                        onMouseDown={
                          isDragSelectable
                            ? (event) => {
                                event.preventDefault();
                                dragSelection.onRowMouseDown(index);
                              }
                            : undefined
                        }
                        onMouseEnter={isDragSelectable ? () => dragSelection.onRowMouseEnter(index) : undefined}
                      >
                        <div className="flex items-center justify-center">
                          <TableCheckbox
                            checked={isSelected}
                            onCheckedChange={(checked) => onRowSelect?.(row, checked)}
                            pointerEventsNone={isDragSelectable}
                            ariaLabel={messages.selectRow}
                            focusOffsetClassName={
                              isSelected
                                ? "ring-offset-bg-table-row-selected group-hover/table-row:ring-offset-bg-table-row-selected-hover"
                                : "ring-offset-bg-table-row-even group-hover/table-row:ring-offset-bg-table-row-hover"
                            }
                          />
                        </div>
                      </td>
                    )}
                    {columnsAfter.map((column) => renderCell(column, row, index))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}) as <T>(props: MergedTableProps<T> & { ref?: React.ForwardedRef<HTMLDivElement> }) => React.ReactElement;

(MergedTable as unknown as { displayName: string }).displayName = "MergedTable";
