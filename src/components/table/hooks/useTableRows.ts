import type { ComponentPropsWithRef, RefObject } from "react";

import { useVirtualRows } from "@/hooks/useVirtualRows";

import type { TableColumn } from "../types";
import { useFillEmptyRows } from "./useFillEmptyRows";

/** 가상화의 첫 계산에 쓰는 행 높이(px). 그린 뒤에는 실제 높이로 바뀐다. */
const ESTIMATED_ROW_HEIGHT = 24;

/**
 * 행을 놓는 방식. 보이는 행만 그리는 것과 남는 자리를 빈 행으로 채우는 것은 함께 쓸 수 없다.
 * - `virtual`: 화면에 보이는 행만 그린다.
 * - `fill`: 모두 그리고 남는 자리를 빈 행으로 채운다.
 * - `plain`: 모두 그린다.
 */
export type RowPlacement = "virtual" | "fill" | "plain";

export const getRowPlacement = (virtualized: boolean, fillEmptyRows: boolean): RowPlacement => {
  if (virtualized) return "virtual";
  return fillEmptyRows ? "fill" : "plain";
};

/** 일부만 그릴 때 `<tr>`에 더하는 속성. 높이를 재고 전체에서 몇 번째인지 알린다. */
type VirtualRowProps = Pick<ComponentPropsWithRef<"tr">, "ref" | "aria-rowindex"> & { "data-index"?: number };

export interface TableBodyRow {
  row: unknown;
  index: number;
  virtualProps?: VirtualRowProps;
}

interface Options {
  rows: unknown[];
  /** 행을 그릴지. 처음 불러오는 중에는 받아 둔 행이 있어도 그리지 않는다. */
  hasRows: boolean;
  placement: RowPlacement;
  rowHeight?: number;
  /** 행 번호를 알릴 때 헤더의 행도 센다. */
  headerRowCount: number;
  visibleColumns: TableColumn<unknown>[];
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  theadRef: RefObject<HTMLTableSectionElement | null>;
  tbodyRef: RefObject<HTMLTableSectionElement | null>;
}

/** 본문에 그릴 행과 그 앞뒤의 빈자리를 정한다. */
export function useTableRows({
  rows,
  hasRows,
  placement,
  rowHeight,
  headerRowCount,
  visibleColumns,
  scrollContainerRef,
  theadRef,
  tbodyRef,
}: Options) {
  const isFilling = placement === "fill" && hasRows;
  const { emptyRowCount, measuredRowHeight } = useFillEmptyRows({
    enabled: isFilling,
    containerRef: scrollContainerRef,
    theadRef,
    tbodyRef,
    excludeRowsSelector: "tr:not([data-empty-row])",
    remainingMode: "sum-real-rows",
    deps: [rows, visibleColumns],
  });

  const { virtualizer, virtualItems, topSpacerHeight, bottomSpacerHeight } = useVirtualRows({
    scrollElementRef: scrollContainerRef,
    count: placement === "virtual" && hasRows ? rows.length : 0,
    estimateSize: rowHeight ?? ESTIMATED_ROW_HEIGHT,
  });

  const getBodyRows = (): TableBodyRow[] => {
    if (!hasRows) return [];
    if (placement !== "virtual") return rows.map((row, index) => ({ row, index }));
    return (
      virtualItems
        // 행이 줄어든 직후에는 이전 계산의 자리가 남아 있을 수 있다.
        .filter(({ index }) => index < rows.length)
        .map(({ index }) => ({
          row: rows[index],
          index,
          virtualProps: {
            ref: virtualizer.measureElement,
            "data-index": index,
            "aria-rowindex": headerRowCount + index + 1,
          },
        }))
    );
  };

  return {
    bodyRows: getBodyRows(),
    /** 모두 그리지 않을 때만 전체 행 수를 알린다. */
    ariaRowCount: placement === "virtual" ? rows.length + headerRowCount : undefined,
    topSpacerHeight,
    bottomSpacerHeight,
    filler: {
      startIndex: rows.length,
      count: isFilling ? emptyRowCount : 0,
      height: rowHeight ?? measuredRowHeight ?? undefined,
    },
  };
}

export type TableRowsLayout = ReturnType<typeof useTableRows>;
