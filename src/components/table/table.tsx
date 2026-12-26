import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { GripVertical } from "@/components/_shared/icons";
import { forwardRef, useCallback, useMemo, useRef, useState } from "react";

import { slot } from "@/components/_shared/slot";
import { useControllable } from "@/components/_shared/use-controllable";
import { LoadingSpinner } from "@/components/loading-spinner";
import { TableCheckbox } from "@/components/table-checkbox";
import { useVirtualRows } from "@/hooks/useVirtualRows";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import {
  applyColumnGroupCollapse,
  applyColumnState,
  buildColumnSlots,
  flattenLeafColumns,
  hasGroupSlot,
} from "./column-group-utils";
import { GroupHeaderToggle } from "./components/GroupHeaderToggle";
import { HeaderFilterRow } from "./components/HeaderFilterRow";
import { SortableHeaderCell } from "./components/SortableHeaderCell";
import { SortHeader } from "./components/SortHeader";
import { TableStatus } from "./components/TableStatus";
import { ariaSort, columnSortValue, nextSort, sortDirectionFor } from "./hooks/sort-state";
import { useColumnResize } from "./hooks/useColumnResize";
import { useElementHeight } from "./hooks/useElementHeight";
import { useFillEmptyRows } from "./hooks/useFillEmptyRows";
import { useStickyColumns } from "./hooks/useStickyColumns";
import { useTableDragSelection } from "./hooks/useTableDragSelection";
import { useTableSort } from "./hooks/useTableSort";
import type { TableColumn, TableProps } from "./types";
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

const NO_COLLAPSED_GROUPS: string[] = [];

/** 가상화의 첫 계산에 쓰는 행 높이(px). 그린 뒤에는 실제 높이로 바뀐다. */
const ESTIMATED_ROW_HEIGHT = 24;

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
      collapsedGroupKeys: controlledCollapsedGroupKeys,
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
      selectedRows = [],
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

    const { sort, sortedData, handleSort } = useTableSort({
      initialSort,
      sort: controlledSort,
      cycle: sortCycle,
      serverSide: serverSideSorting,
      onSort: onSortChange || undefined,
    });

    const canSort = (column: TableColumn<unknown>) =>
      Boolean(column.sortable && (enableSorting || serverSideSorting));
    const sortState = (column: TableColumn<unknown>) =>
      canSort(column) ? ariaSort(sortDirectionFor(sort, column.key)) : undefined;
    const renderSortHeader = (column: TableColumn<unknown>) => {
      if (!canSort(column)) return <span>{column.header}</span>;
      const current = sortDirectionFor(sort, column.key);
      const next = nextSort(sort, column.key, sortCycle)?.direction ?? null;
      return (
        <SortHeader
          current={current}
          label={formatSortLabel?.(column, current, next)}
          onSort={() => handleSort(column.key)}
        >
          {column.header}
        </SortHeader>
      );
    };

    const displayData = useMemo(() => {
      if (!enableSorting || serverSideSorting) {
        return data;
      }
      return sortedData(data, (row, key) => {
        return columnSortValue(row, key, columns);
      });
    }, [data, enableSorting, serverSideSorting, sortedData, columns]);

    const tableRef = useRef<HTMLTableElement>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const setScrollContainer = useCallback(
      (node: HTMLDivElement | null) => {
        scrollContainerRef.current = node;
        if (scrollRef) scrollRef.current = node;
      },
      [scrollRef],
    );
    const theadRef = useRef<HTMLTableSectionElement>(null);
    const tbodyRef = useRef<HTMLTableSectionElement>(null);

    const columnStateEnabled = Boolean(columnState);

    const dragSensors = useSensors(
      useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
      useSensor(KeyboardSensor, {
        coordinateGetter: sortableKeyboardCoordinates,
      }),
    );

    // 그룹 메타가 있으면 슬롯 단위 표현으로 묶고, 없으면 단일 컬럼 = 슬롯 1:1.
    // columnOrder/hiddenColumns가 다루는 키는 슬롯 키(그룹키 또는 컬럼키).
    const allSlots = useMemo(
      () => buildColumnSlots(columns, columnGroups),
      [columns, columnGroups],
    );

    const [collapsedGroupKeys, setCollapsedGroupKeys] = useControllable(
      controlledCollapsedGroupKeys,
      defaultCollapsedGroupKeys,
      onCollapsedGroupKeysChange,
    );
    const toggleGroup = (key: string) =>
      setCollapsedGroupKeys(
        collapsedGroupKeys.includes(key)
          ? collapsedGroupKeys.filter((item) => item !== key)
          : [...collapsedGroupKeys, key],
      );
    // 접힌 그룹은 컬럼 하나의 폭에 그룹 제목까지 들어가야 한다. 저장된 너비는 건드리지 않고 그릴 때만 넓힌다.
    const [collapsedGroupWidths, setCollapsedGroupWidths] = useState<Record<string, number>>({});

    const visibleSlots = useMemo(() => {
      const expandedSlots = columnState
        ? applyColumnState(allSlots, columnState.columnOrder, new Set(columnState.hiddenColumns))
        : allSlots.filter((s) => !(s.kind === "column" && s.leafColumns[0].hidden));
      return applyColumnGroupCollapse(expandedSlots, collapsedGroupKeys);
    }, [allSlots, columnState, collapsedGroupKeys]);

    const visibleColumns = useMemo(
      () => flattenLeafColumns(visibleSlots),
      [visibleSlots],
    );

    const hasGroup = useMemo(() => hasGroupSlot(visibleSlots), [visibleSlots]);

    // 슬롯 키 → 슬롯 매핑 (DnD overColumn 검사에 사용).
    const slotMap = useMemo(
      () => new Map(allSlots.map((s) => [s.key, s])),
      [allSlots],
    );

    const handleHeaderDragEnd = (event: DragEndEvent) => {
      const { active, over } = event;
      if (!columnState || !over || active.id === over.id) {
        return;
      }
      // 시스템 컬럼은 드롭 타겟이 될 수 없다. (위치 고정 — 다른 컬럼이 자기 자리에 끼어들지 못함)
      // 그룹 슬롯은 항상 드롭 가능 (excludeFromPreset 개념 없음).
      const overSlot = slotMap.get(String(over.id));
      if (
        overSlot?.kind === "column" &&
        overSlot.leafColumns[0].excludeFromPreset
      ) {
        return;
      }
      const order = columnState.columnOrder;
      const fromIndex = order.indexOf(String(active.id));
      const toIndex = order.indexOf(String(over.id));
      if (fromIndex === -1 || toIndex === -1) {
        return;
      }
      columnState.onColumnOrderChange(arrayMove(order, fromIndex, toIndex));
    };

    const {
      handleMouseDown: handleResizeMouseDown,
      handleDoubleClick: handleResizeDoubleClick,
      getColumnWidth: getBaseColumnWidth,
      measureRef,
    } = useColumnResize({
      columns: visibleColumns,
      data: displayData,
      getCellContent: (row, key) => {
        const column = visibleColumns.find(
          (col: TableColumn<unknown>) => col.key === key,
        );
        return column?.accessor
          ? column.accessor(row)
          : ((row as Record<string, unknown>)[key] as React.ReactNode);
      },
      tableRef,
      // columnState 사용 페이지: 너비를 외부 store와 동기화. 미사용 페이지: 종전대로 storageKey에 단일 저장.
      ...(columnState
        ? {
            controlledWidths: columnState.columnWidths,
            onColumnWidthsChange: columnState.onColumnWidthsChange,
          }
        : { storageKey }),
    });

    const collapsedColumnWidths = useMemo(
      () =>
        new Map(
          visibleSlots
            .filter((s) => s.collapse?.collapsed)
            .map((s) => [s.leafColumns[0].key, collapsedGroupWidths[s.key] ?? 0]),
        ),
      [visibleSlots, collapsedGroupWidths],
    );
    const getColumnWidth = useCallback(
      (key: string, width?: number | string) => {
        const base = getBaseColumnWidth(key, width);
        const required = collapsedColumnWidths.get(key);
        return required && base.endsWith("px") && parseFloat(base) < required ? `${required}px` : base;
      },
      [getBaseColumnWidth, collapsedColumnWidths],
    );

    const hasRows = displayData.length > 0 && !loading;
    // 필터가 있는 표는 결과가 없을 때도 조건을 고칠 수 있게 헤더를 남긴다.
    const hasHeaderFilters = showHeaderFilters && visibleColumns.some((column) => column.headerFilter !== undefined);
    const isTableRendered = hasRows || hasHeaderFilters;

    const baseClasses = getTableBaseClasses();
    const variantClasses = getTableVariantClasses(variant);
    const sizeClasses = getTableSizeClasses(size);

    // 테이블 총 너비 = 모든 컬럼 width(px) 합 (+ 선택 컬럼 48px).
    // table-layout:fixed에서 width:100%로 두면, col 합이 컨테이너를 넘을 때 테이블이
    // 자기 width(100%=컨테이너)와 충돌하며 가로 스크롤이 무한 확장된다(특히 width:100%
    // spacer col이 있으면 재귀적으로 폭주). 테이블 width를 컬럼 합 px로 못박으면
    // 테이블이 자기 col 합과 같아져 충돌이 사라진다. 합이 컨테이너보다 작을 땐
    // minWidth:100%가 컨테이너까지 늘려 우측 여백을 자동으로 채운다.
    const selectColWidth =
      enableRowSelection && enableSelectAll ? 48 : 0;
    const totalColumnsWidth = useMemo(() => {
      const sum = visibleColumns.reduce((acc, column) => {
        const w = getColumnWidth(column.key, column.width);
        const px = parseFloat(w);
        return acc + (Number.isFinite(px) ? px : 0);
      }, 0);
      return sum + selectColWidth;
    }, [visibleColumns, getColumnWidth, selectColWidth]);

    const containerStyle = useMemo(() => {
      const style: React.CSSProperties = {};
      if (height) {
        style.height = typeof height === "number" ? `${height}px` : height;
      }
      if (maxHeight) {
        style.maxHeight =
          typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight;
      }
      return style;
    }, [height, maxHeight]);

    const { emptyRowCount, measuredRowHeight } = useFillEmptyRows({
      enabled: fillEmptyRows && !virtualized && hasRows,
      containerRef: scrollContainerRef,
      theadRef,
      tbodyRef,
      excludeRowsSelector: "tr:not([data-empty-row])",
      remainingMode: "sum-real-rows",
      deps: [displayData, visibleColumns],
    });

    // 그룹 헤더는 colSpan 한 칸이라 하위 컬럼만 고정하면 헤더와 본문이 어긋난다. 그룹 밖 컬럼만 고정한다.
    const stickyStyle = useStickyColumns({
      keys: visibleSlots
        .filter((s) => s.kind === "column" && s.leafColumns[0].sticky)
        .map((s) => s.key),
      tableRef,
      theadRef,
      enabled: isTableRendered,
    });

    const { virtualizer, virtualItems, topSpacerHeight, bottomSpacerHeight } = useVirtualRows({
      scrollElementRef: scrollContainerRef,
      count: virtualized && hasRows ? displayData.length : 0,
      estimateSize: rowHeight ?? ESTIMATED_ROW_HEIGHT,
    });
    const renderedRows = !hasRows
      ? []
      : virtualized
        ? virtualItems
            .filter((item) => item.index < displayData.length)
            .map((item) => ({ row: displayData[item.index], index: item.index }))
        : displayData.map((row, index) => ({ row, index }));
    // 일부만 그릴 때 알려 줄 행 번호는 헤더 행도 센다.
    const headerRowCount = 1 + (hasGroup ? 1 : 0) + (hasHeaderFilters ? 1 : 0);
    const columnCount = visibleColumns.length + (enableRowSelection && enableSelectAll ? 1 : 0);

    // 필터를 고치는 동안 다시 불러와도 입력이 흐려지지 않게 헤더 아래만 덮는다.
    const overlayTop = useElementHeight(theadRef, hasHeaderFilters);

    const isRowSelected = (row: unknown) => {
      if (!enableRowSelection || selectedRows.length === 0) {
        return false;
      }
      if (rowCompare) {
        return selectedRows.some((selectedRow) => rowCompare(selectedRow, row));
      }
      return selectedRows.some((selectedRow) => selectedRow === row);
    };

    const isAllSelected = useMemo(() => {
      if (!enableRowSelection || !enableSelectAll || displayData.length === 0) {
        return false;
      }
      return displayData.every((row) => isRowSelected(row));
    }, [enableRowSelection, enableSelectAll, displayData, isRowSelected]);

    const handleSelectAll = () => {
      if (!enableRowSelection || !onRowSelect) return;
      if (isAllSelected) {
        displayData.forEach((row) => {
          if (isRowSelected(row)) {
            onRowSelect(row, false);
          }
        });
      } else {
        displayData.forEach((row) => {
          if (!isRowSelected(row)) {
            onRowSelect(row, true);
          }
        });
      }
    };

    // 드래그 다중 선택은 안정 식별자(getRowId)가 있을 때만 활성 — 인덱스 기반은 데이터 변경에 취약.
    // getRowId가 없으면 클릭 단건 선택만 동작 (드래그 hook은 no-op, 체크박스는 자체 onCheckedChange로 폴백).
    const dragSelectionEnabled =
      enableRowSelection && !!onRowSelect && !!getRowId;
    const dragSelection = useTableDragSelection({
      rows: displayData,
      getRowId: getRowId ?? (() => -1),
      isSelected: (row) => isRowSelected(row),
      setSelected: (row, next) => onRowSelect?.(row, next),
      enabled: dragSelectionEnabled,
      scrollContainerRef,
    });

    const getRowClasses = (row: unknown, index: number) => {
      const classes: string[] = [getStripedRowClasses(index), "group/table-row"];
      if (isRowSelected(row)) classes.push(getSelectedRowClasses());
      if (onRowClick) classes.push(getHoverableRowClasses());
      return cn(classes);
    };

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
          ref={measureRef}
          className="absolute invisible whitespace-nowrap"
          style={{ top: "-9999px", left: "-9999px" }}
        />

        <div className="flex flex-1 flex-col min-h-0 gap-4 md:gap-5 xl:gap-6">
          {/* overlay와 scroll-container를 한 relative wrapper로 묶어 overlay의 inset-0가 footer를 포함하지 않게 분리. */}
          <div className="relative flex flex-1 flex-col min-h-0">
            <div
              className={cn(
                "pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-bg-surface/60 backdrop-blur-[2px] transition-opacity duration-(--duration-fast)",
                isFetching ? "opacity-100" : "opacity-0",
              )}
              style={{ top: overlayTop }}
              {...(isFetching
                ? { role: "status", "aria-live": "polite" as const }
                : { "aria-hidden": true as const })}
            >
              <LoadingSpinner message="" className="min-h-0" />
            </div>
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
            {isTableRendered && (
              <DndContext
                sensors={dragSensors}
                collisionDetection={closestCenter}
                onDragEnd={handleHeaderDragEnd}
                modifiers={[restrictHeaderDrag]}
              >
              <table
                {...slot("table", { variant, size })}
                ref={tableRef}
                className={cn(baseClasses, variantClasses, sizeClasses, "shrink-0")}
                aria-rowcount={virtualized ? displayData.length + headerRowCount : undefined}
                style={{
                  tableLayout: "fixed",
                  minWidth: "100%",
                  width: `${totalColumnsWidth}px`,
                }}
              >
                <colgroup>
                  {enableRowSelection && enableSelectAll && (
                    <col style={{ width: "48px" }} />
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
                </colgroup>
                <thead
                  {...slot("table-header")}
                  ref={theadRef}
                  className={getTableHeaderClasses()}
                  style={{
                    position: stickyHeader ? "sticky" : "relative",
                    top: stickyHeader ? 0 : undefined,
                    zIndex: stickyHeader ? 20 : undefined,
                    // 배경은 getTableHeaderClasses()의 bg-bg-table-header 토큰을 그대로 쓴다.
                    // 과거 여기에 "white"를 하드코딩해, 다크모드에서 헤더 드래그로 셀이 자리를
                    // 비우면 흰 배경이 드러나는 버그가 있었다.
                  }}
                >
                  <tr>
                    {enableRowSelection && enableSelectAll && (
                      <th
                        {...slot("table-header-cell")}
                        rowSpan={hasGroup ? 2 : 1}
                        className={cn(
                          getTableHeaderCellClasses(),
                          getColumnAlignClasses("center"),
                          "w-12 px-0",
                        )}
                      >
                        <div className="flex items-center justify-center">
                          <TableCheckbox
                            checked={isAllSelected}
                            onCheckedChange={() => handleSelectAll()}
                            ariaLabel={messages.selectAll}
                            focusOffsetClassName="ring-offset-bg-table-header"
                          />
                        </div>
                      </th>
                    )}
                    <SortableContext
                      items={visibleSlots.map((s) => s.key)}
                      strategy={horizontalListSortingStrategy}
                    >
                      {visibleSlots.map((slot) => {
                        // 그룹 슬롯 — 상단 row에 그룹 헤더(colSpan = 하위 컬럼 수).
                        // 그룹 자체는 항상 드래그 가능 (시스템 컬럼 개념 없음).
                        if (slot.kind === "group") {
                          return (
                            <SortableHeaderCell
                              key={slot.key}
                              id={slot.key}
                              disabled={!columnStateEnabled}
                              as="th"
                              colSpan={slot.leafColumns.length}
                              className={cn(
                                getTableHeaderCellClasses(),
                                getColumnAlignClasses("center"),
                                "group/header-cell relative",
                                slot.hideOnMobile && "hidden md:table-cell",
                              )}
                            >
                              {columnStateEnabled && (
                                <span
                                  className="absolute left-0.5 top-1/2 -translate-y-1/2 text-fg-subtle opacity-0 transition-opacity group-hover/header-cell:opacity-100"
                                  aria-hidden="true"
                                >
                                  <GripVertical className="h-3.5 w-3.5" />
                                </span>
                              )}
                              {slot.collapse ? (
                                <GroupHeaderToggle
                                  header={slot.header}
                                  collapsed={slot.collapse.collapsed}
                                  hiddenCount={slot.collapse.hiddenCount}
                                  onToggle={() => toggleGroup(slot.key)}
                                  onRequiredWidthChange={(width) =>
                                    setCollapsedGroupWidths((previous) =>
                                      previous[slot.key] === width ? previous : { ...previous, [slot.key]: width },
                                    )
                                  }
                                />
                              ) : (
                                <div className="flex items-center justify-center w-full pr-1 pl-3 select-none">
                                  <span>{slot.header}</span>
                                </div>
                              )}
                            </SortableHeaderCell>
                          );
                        }
                        // 단일 컬럼 슬롯 — 기존 헤더 셀과 동일. hasGroup일 때만 rowSpan=2.
                        const column = slot.leafColumns[0];
                        const dragDisabled =
                          !columnStateEnabled ||
                          column.excludeFromPreset === true;
                        return (
                          <SortableHeaderCell
                            key={column.key}
                            id={column.key}
                            disabled={dragDisabled}
                            as="th"
                            aria-sort={sortState(column)}
                            hasSortButton={canSort(column)}
                            stickyKey={column.sticky ? column.key : undefined}
                            rowSpan={hasGroup ? 2 : 1}
                            className={cn(
                              getTableHeaderCellClasses(),
                              getColumnAlignClasses("center"),
                              "group/header-cell relative",
                              column.sticky && getStickyHeaderCellClasses(),
                              column.hideOnMobile && "hidden md:table-cell",
                            )}
                            style={{
                              ...stickyStyle(column.key),
                              width: getColumnWidth(column.key, column.width),
                              minWidth: column.minWidth || 50,
                            }}
                          >
                            {!dragDisabled && (
                              <span
                                className="absolute left-0.5 top-1/2 -translate-y-1/2 text-fg-subtle opacity-0 transition-opacity group-hover/header-cell:opacity-100"
                                aria-hidden="true"
                              >
                                <GripVertical className="h-3.5 w-3.5" />
                              </span>
                            )}
                            <div className="flex items-center justify-center w-full pr-1 pl-3 select-none">
                              {renderSortHeader(column)}
                            </div>
                            {/* 시스템 컬럼은 프리셋 셀렉터에 노출되지 않고 위치도 고정이라
                                너비만 조절 가능하면 일관성이 깨진다. 리사이즈 핸들 자체를 숨긴다. */}
                            {column.excludeFromPreset !== true && (
                              <div
                                className="group/resize absolute right-0 top-0 h-full w-3 cursor-col-resize z-50 flex items-center justify-center"
                                onPointerDown={(e) => e.stopPropagation()}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleResizeMouseDown(column.key, e);
                                }}
                                onDoubleClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleResizeDoubleClick(column.key, e);
                                }}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                }}
                                style={{ touchAction: "none" }}
                                title={messages.resizeColumn}
                              >
                                <span
                                  aria-hidden="true"
                                  className="h-1/2 w-0.5 rounded-full bg-transparent transition-colors group-hover/header-cell:bg-border-default group-hover/resize:!bg-primary-indicator group-active/resize:!bg-primary-hover"
                                />
                              </div>
                            )}
                          </SortableHeaderCell>
                        );
                      })}
                    </SortableContext>
                  </tr>
                  {hasGroup && (
                    <tr>
                      {visibleSlots
                        .filter((s) => s.kind === "group")
                        .flatMap((s) => s.leafColumns)
                        .map((column) => (
                          <th
                            key={column.key}
                            {...slot("table-header-cell")}
                            aria-sort={sortState(column)}
                            className={cn(
                              getTableHeaderCellClasses(),
                              getColumnAlignClasses(column.align ?? "center"),
                              column.hideOnMobile && "hidden md:table-cell",
                            )}
                            style={{
                              width: getColumnWidth(column.key, column.width),
                              minWidth: column.minWidth || 50,
                            }}
                          >
                            <div className="flex items-center justify-center w-full pr-1 pl-3 select-none">
                              {renderSortHeader(column)}
                            </div>
                          </th>
                        ))}
                    </tr>
                  )}
                  <HeaderFilterRow
                    open={hasHeaderFilters}
                    columns={visibleColumns}
                    hasSelectionColumn={enableRowSelection && enableSelectAll}
                    stickyStyle={stickyStyle}
                  />
                </thead>
                <tbody ref={tbodyRef}>
                  {topSpacerHeight > 0 && (
                    <tr aria-hidden="true" style={{ height: topSpacerHeight }}>
                      <td colSpan={columnCount} className="p-0" />
                    </tr>
                  )}
                  {renderedRows.map(({ row, index }) => {
                    const isSelected = isRowSelected(row);
                    return (
                      <tr
                        key={index}
                        ref={virtualized ? virtualizer.measureElement : undefined}
                        data-index={virtualized ? index : undefined}
                        aria-rowindex={virtualized ? headerRowCount + index + 1 : undefined}
                        {...slot("table-row", { selected: isSelected, interactive: Boolean(onRowClick), empty: false })}
                        className={getRowClasses(row, index)}
                        onClick={() => onRowClick?.(row, index)}
                        style={rowHeight ? { height: `${rowHeight}px` } : undefined}
                      >
                        {enableRowSelection && enableSelectAll && (
                          <td
                            {...slot("table-cell")}
                            className={cn(
                              getTableCellClasses(),
                              getColumnAlignClasses("center"),
                              // 포커스 링이 좁은 행 경계에서 잘리지 않도록 한다.
                              "relative w-12 select-none overflow-visible focus-within:z-10",
                            )}
                            onClick={(e) => e.stopPropagation()}
                            onMouseDown={
                              dragSelectionEnabled
                                ? (e) => {
                                    e.preventDefault();
                                    dragSelection.onRowMouseDown(index);
                                  }
                                : undefined
                            }
                            onMouseEnter={
                              dragSelectionEnabled
                                ? () => dragSelection.onRowMouseEnter(index)
                                : undefined
                            }
                          >
                            <div className="flex items-center justify-center">
                              <TableCheckbox
                                checked={isSelected}
                                onCheckedChange={(checked) =>
                                  onRowSelect?.(row, checked)
                                }
                                pointerEventsNone={dragSelectionEnabled}
                                ariaLabel={messages.selectRow}
                                focusOffsetClassName={
                                  isSelected
                                    ? "ring-offset-bg-table-row-selected group-hover/table-row:ring-offset-bg-table-row-selected-hover"
                                    : index % 2 === 0
                                      ? "ring-offset-bg-table-row-even group-hover/table-row:ring-offset-bg-table-row-hover"
                                      : "ring-offset-bg-table-row-odd group-hover/table-row:ring-offset-bg-table-row-hover"
                                }
                              />
                            </div>
                          </td>
                        )}
                        {visibleColumns.map((column) => {
                          const cellContent = column.accessor
                            ? column.accessor(row)
                            : (row as Record<string, unknown>)[column.key];

                          return (
                            <td
                              key={column.key}
                              {...slot("table-cell")}
                              className={cn(
                                getTableCellClasses(),
                                getColumnAlignClasses(column.align),
                                stickyStyle(column.key) && getStickyCellClasses(),
                                column.hideOnMobile && "hidden md:table-cell",
                              )}
                              style={{
                                ...stickyStyle(column.key),
                                width: getColumnWidth(column.key, column.width),
                                minWidth: column.minWidth || 50,
                                ...(rowHeight
                                  ? {
                                      height: `${rowHeight}px`,
                                      maxHeight: `${rowHeight}px`,
                                      overflow: "hidden",
                                    }
                                  : {}),
                              }}
                            >
                              {cellContent as React.ReactNode}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                  {bottomSpacerHeight > 0 && (
                    <tr aria-hidden="true" style={{ height: bottomSpacerHeight }}>
                      <td colSpan={columnCount} className="p-0" />
                    </tr>
                  )}
                  {fillEmptyRows &&
                    hasRows &&
                    !virtualized &&
                    Array.from({ length: emptyRowCount }).map((_, i) => {
                      const stripeIndex = displayData.length + i;
                      const fillerHeight = rowHeight ?? measuredRowHeight ?? undefined;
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
                              className={cn(getTableCellClasses(), "w-12")}
                              style={
                                fillerHeight ? { height: `${fillerHeight}px` } : undefined
                              }
                            />
                          )}
                          {visibleColumns.map((column) => {
                            return (
                              <td
                                key={column.key}
                                {...slot("table-cell")}
                                className={cn(
                                  getTableCellClasses(),
                                  column.hideOnMobile && "hidden md:table-cell",
                                )}
                                style={{
                                  width: getColumnWidth(column.key, column.width),
                                  minWidth: column.minWidth || 50,
                                  ...(fillerHeight ? { height: `${fillerHeight}px` } : {}),
                                }}
                              />
                            );
                          })}
                        </tr>
                      );
                    })}
                </tbody>
              </table>
              </DndContext>
            )}
            {!hasRows &&
              (loading ? (
                <div className="flex flex-1 items-center justify-center p-8">
                  <LoadingSpinner className="min-h-0" />
                </div>
              ) : (
                <TableStatus
                  emptyMessage={emptyMessage ?? messages.noData}
                  errorMessage={errorMessage}
                  onRetry={onRetry}
                  className={hasHeaderFilters ? "sticky left-0 h-auto w-full flex-1" : undefined}
                />
              ))}
            {hasRows && scrollEndSlot && <div className="sticky left-0 w-full">{scrollEndSlot}</div>}
            </div>
          </div>

          {footerSlot ??
            (totalElements !== undefined ? (
              <div {...slot("table-footer")} className="flex justify-end shrink-0 text-sm text-fg-muted">
                <span>{messages.totalCount(totalElements)}</span>
              </div>
            ) : null)}
        </div>
      </div>
    );
  },
) as <T>(
  props: TableProps<T> & { ref?: React.ForwardedRef<HTMLDivElement> },
) => React.ReactElement;

(Table as unknown as { displayName: string }).displayName = "Table";
