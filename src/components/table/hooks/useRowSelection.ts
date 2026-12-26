import type { TableCommonProps } from "../types";

type Options = Pick<
  TableCommonProps<unknown>,
  "selectedRows" | "onRowSelect" | "enableRowSelection" | "enableSelectAll" | "rowCompare"
> & {
  /** 화면에 있는 행. 모두 선택은 이 행만 다룬다. */
  rows: unknown[];
};

/** 행이 선택됐는지 보고, 보이는 행을 한꺼번에 선택하거나 푼다. */
export function useRowSelection({
  rows,
  selectedRows = [],
  onRowSelect,
  enableRowSelection = false,
  enableSelectAll = false,
  rowCompare = (selectedRow, row) => selectedRow === row,
}: Options) {
  const isRowSelected = (row: unknown) =>
    enableRowSelection && selectedRows.some((selectedRow) => rowCompare(selectedRow, row));

  const isAllSelected =
    enableRowSelection && enableSelectAll && rows.length > 0 && rows.every(isRowSelected);

  const toggleAll = () => {
    if (!enableRowSelection || !onRowSelect) return;
    rows.forEach((row) => {
      if (isRowSelected(row) === isAllSelected) onRowSelect(row, !isAllSelected);
    });
  };

  return { isRowSelected, isAllSelected, toggleAll };
}
