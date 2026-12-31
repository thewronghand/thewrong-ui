import { useCallback, useMemo, useState, type RefObject } from "react";

import { useControllable } from "@/components/_shared/use-controllable";

import {
  applyColumnGroupCollapse,
  applyColumnState,
  buildColumnSlots,
  flattenLeafColumns,
} from "../column-group-utils";
import { buildLanes, SELECTION_LANE, sumWidths } from "../table-lanes";
import type { TableProps } from "../types";
import { useColumnResize } from "./useColumnResize";
import { useHeaderReorder } from "./useHeaderReorder";
import { useStickyColumns } from "./useStickyColumns";

type Options = Pick<
  TableProps<unknown>,
  "columns" | "columnGroups" | "collapsedGroupKeys" | "onCollapsedGroupKeysChange" | "storageKey" | "columnState"
> & {
  defaultCollapsedGroupKeys: string[];
  showHeaderFilters: boolean;
  hasSelection: boolean;
  /** 그릴 행이 있는지. 행이 없고 필터도 없으면 표가 없어 고정 컬럼을 재지 않는다. */
  hasRows: boolean;
  tableRef: RefObject<HTMLTableElement | null>;
  theadRef: RefObject<HTMLTableSectionElement | null>;
};

/** 어떤 컬럼을 어떤 순서와 폭으로 놓을지 정한다. 순서, 숨김, 그룹 접기, 너비 조절, 고정을 모두 반영한 자리를 돌려준다. */
export function useTableColumns({
  columns,
  columnGroups,
  collapsedGroupKeys: controlledCollapsedGroupKeys,
  defaultCollapsedGroupKeys,
  onCollapsedGroupKeysChange,
  showHeaderFilters,
  storageKey,
  columnState,
  hasSelection,
  hasRows,
  tableRef,
  theadRef,
}: Options) {
  // 그룹 메타가 있으면 슬롯 단위 표현으로 묶고, 없으면 단일 컬럼 = 슬롯 1:1.
  // columnOrder/hiddenColumns가 다루는 키는 슬롯 키(그룹키 또는 컬럼키).
  const allSlots = useMemo(() => buildColumnSlots(columns, columnGroups), [columns, columnGroups]);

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

  const slots = useMemo(() => {
    const expandedSlots = columnState
      ? applyColumnState(allSlots, columnState.columnOrder, new Set(columnState.hiddenColumns))
      : allSlots.filter((slot) => !(slot.kind === "column" && slot.leafColumns[0].hidden));
    return applyColumnGroupCollapse(expandedSlots, collapsedGroupKeys);
  }, [allSlots, columnState, collapsedGroupKeys]);
  const visibleColumns = useMemo(() => flattenLeafColumns(slots), [slots]);

  // 시스템 컬럼 자리에는 다른 컬럼이 끼어들지 못한다. 그룹에는 시스템 컬럼 개념이 없다.
  const { sensors, onDragEnd } = useHeaderReorder(columnState, (key) => {
    const slot = allSlots.find((item) => item.key === key);
    return slot?.kind === "column" && slot.leafColumns[0].excludeFromPreset === true;
  });

  const {
    handleMouseDown: startResize,
    getColumnWidth,
    measureRef,
  } = useColumnResize({
    columns: visibleColumns,
    tableRef,
    // columnState 사용 페이지: 너비를 외부 store와 동기화. 미사용 페이지: 종전대로 storageKey에 단일 저장.
    ...(columnState
      ? {
          controlledWidths: columnState.columnWidths,
          onColumnWidthsChange: columnState.onColumnWidthsChange,
        }
      : { storageKey }),
  });

  // 접힌 그룹은 컬럼 하나의 폭에 그룹 제목까지 들어가야 한다. 저장된 너비는 건드리지 않고 그릴 때만 넓힌다.
  const [collapsedGroupWidths, setCollapsedGroupWidths] = useState<Record<string, number>>({});
  const setCollapsedGroupWidth = useCallback(
    (key: string, width: number) =>
      setCollapsedGroupWidths((previous) => (previous[key] === width ? previous : { ...previous, [key]: width })),
    [],
  );
  const requiredWidths = useMemo(
    () =>
      new Map(
        slots
          .filter((slot) => slot.collapse?.collapsed)
          .map((slot) => [slot.leafColumns[0].key, collapsedGroupWidths[slot.key] ?? 0]),
      ),
    [slots, collapsedGroupWidths],
  );
  const getWidth = useCallback(
    (key: string, width?: number | string) => {
      const base = getColumnWidth(key, width);
      const required = requiredWidths.get(key);
      return required && base.endsWith("px") && parseFloat(base) < required ? `${required}px` : base;
    },
    [getColumnWidth, requiredWidths],
  );

  // 테이블 총 너비 = 모든 컬럼 width(px) 합 (+ 선택 컬럼).
  // table-layout:fixed에서 width:100%로 두면, col 합이 컨테이너를 넘을 때 테이블이
  // 자기 width(100%=컨테이너)와 충돌하며 가로 스크롤이 무한 확장된다(특히 width:100%
  // spacer col이 있으면 재귀적으로 폭주). 테이블 width를 컬럼 합 px로 못박으면
  // 테이블이 자기 col 합과 같아져 충돌이 사라진다. 합이 컨테이너보다 작을 땐
  // minWidth:100%가 컨테이너까지 늘려 우측 여백을 자동으로 채운다.
  //
  // 이 메모를 빼면 표의 폭이 달라진다. 폭을 적지 않은 컬럼은 첫 렌더에서 150px이고 그 뒤로는 제목을 잰 폭인데,
  // 합은 컬럼이나 너비가 바뀔 때만 다시 세어 그 전까지 150px로 남는다.
  const totalWidth = useMemo(
    () =>
      sumWidths([
        ...visibleColumns.map((column) => getWidth(column.key, column.width)),
        ...(hasSelection ? [SELECTION_LANE.width] : []),
      ]),
    [visibleColumns, getWidth, hasSelection],
  );

  // 필터가 있는 표는 결과가 없을 때도 조건을 고칠 수 있게 헤더를 남긴다.
  const hasHeaderFilters = showHeaderFilters && visibleColumns.some((column) => column.headerFilter !== undefined);

  // 그룹 헤더는 colSpan 한 칸이라 하위 컬럼만 고정하면 헤더와 본문이 어긋난다. 그룹 밖 컬럼만 고정한다.
  const getSticky = useStickyColumns({
    keys: slots.filter((slot) => slot.kind === "column" && slot.leafColumns[0].sticky).map((slot) => slot.key),
    tableRef,
    theadRef,
    enabled: hasRows || hasHeaderFilters,
  });

  const lanes = buildLanes({ slots, hasSelection, getWidth, getSticky });

  return {
    ...lanes,
    visibleColumns,
    totalWidth,
    hasHeaderFilters,
    /** 제목 행, 그룹에 속한 컬럼의 행, 필터 행을 센 수. */
    headerRowCount: 1 + (lanes.groupedLanes.length > 0 ? 1 : 0) + (hasHeaderFilters ? 1 : 0),
    slotKeys: slots.map((slot) => slot.key),
    canReorder: Boolean(columnState),
    reorder: { sensors, onDragEnd },
    startResize,
    measureRef,
    toggleGroup,
    setCollapsedGroupWidth,
  };
}

export type TableColumnsLayout = ReturnType<typeof useTableColumns>;
