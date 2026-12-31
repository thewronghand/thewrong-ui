import type { MouseEvent, RefObject } from "react";

import type { TableCommonProps } from "../types";
import { useRowSelection } from "./useRowSelection";
import { useTableDragSelection } from "./useTableDragSelection";

type Options = Pick<TableCommonProps<unknown>, "selectedRows" | "onRowSelect" | "rowCompare" | "getRowId"> & {
  rows: unknown[];
  enableRowSelection: boolean;
  enableSelectAll: boolean;
  scrollContainerRef: RefObject<HTMLDivElement | null>;
};

/** 행 선택과, 체크박스를 끌어 여러 행을 고르는 일을 함께 맡는다. */
export function useTableSelection({
  rows,
  selectedRows,
  onRowSelect,
  enableRowSelection,
  enableSelectAll,
  rowCompare,
  getRowId,
  scrollContainerRef,
}: Options) {
  const { isRowSelected, isAllSelected, toggleAll } = useRowSelection({
    rows,
    selectedRows,
    onRowSelect,
    enableRowSelection,
    enableSelectAll,
    rowCompare,
  });

  // 드래그 다중 선택은 안정 식별자(getRowId)가 있을 때만 활성 — 인덱스 기반은 데이터 변경에 취약.
  const canDrag = enableRowSelection && Boolean(onRowSelect) && Boolean(getRowId);
  const drag = useTableDragSelection({
    rows,
    getRowId: getRowId ?? (() => -1),
    isSelected: isRowSelected,
    setSelected: (row, selected) => onRowSelect?.(row, selected),
    enabled: canDrag,
    scrollContainerRef,
  });

  return {
    isRowSelected,
    isAllSelected,
    toggleAll,
    selectRow: (row: unknown, selected: boolean) => onRowSelect?.(row, selected),
    /** 체크박스 칸을 끌 때의 핸들러. 끌 수 없는 표에는 없고, 그때는 체크박스가 직접 눌린다. */
    getDragProps: canDrag
      ? (index: number) => ({
          onMouseDown: (event: MouseEvent) => {
            event.preventDefault();
            drag.onRowMouseDown(index);
          },
          onMouseEnter: () => drag.onRowMouseEnter(index),
        })
      : undefined,
  };
}

export type TableSelection = ReturnType<typeof useTableSelection>;
