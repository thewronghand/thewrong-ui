import { useMemo } from "react";

import { SortHeader } from "../components/SortHeader";
import type { TableCommonProps, TableColumn } from "../types";
import { ariaSort, columnSortValue, nextSort, sortDirectionFor } from "./sort-state";
import { useTableSort } from "./useTableSort";

type Options = Pick<
  TableCommonProps<unknown>,
  | "data"
  | "columns"
  | "enableSorting"
  | "sortCycle"
  | "formatSortLabel"
  | "serverSideSorting"
  | "onSortChange"
  | "initialSort"
  | "sort"
>;

/** 표가 그릴 순서로 놓은 행과, 정렬 버튼이 든 헤더를 만든다. 서버가 정렬하면 받은 순서 그대로 둔다. */
export function useDisplaySort({
  data,
  columns,
  enableSorting = false,
  sortCycle = "tri",
  formatSortLabel,
  serverSideSorting = false,
  onSortChange,
  initialSort,
  sort: controlledSort,
}: Options) {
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
    if (!enableSorting || serverSideSorting) return data;
    return sortedData(data, (row, key) => columnSortValue(row, key, columns));
  }, [data, enableSorting, serverSideSorting, sortedData, columns]);

  return { displayData, canSort, sortState, renderSortHeader };
}
