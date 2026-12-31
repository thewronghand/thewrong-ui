import { useState, useCallback } from "react";

import type { ColumnSort } from "@/components/table/types";

import { nextSort, type SortCycle } from "./sort-state";

/**
 * 테이블 정렬 훅 옵션
 */
export interface UseTableSortOptions {
  /**
   * 초기 정렬 상태
   */
  initialSort?: ColumnSort;
  /** null을 포함해 지정하면 외부 정렬 상태를 사용하고 변경은 onSort에 알린다. */
  sort?: ColumnSort | null;
  /**
   * 서버 사이드 정렬 사용 여부
   * @default false
   */
  serverSide?: boolean;
  /**
   * 서버 정렬 또는 controlled sort의 변경 콜백
   */
  onSort?: (sort: ColumnSort | null) => void;
  /** 정렬 순서. tri는 오름차순 → 내림차순 → 해제, toggle은 두 방향만 순환한다. */
  cycle?: SortCycle;
}

/**
 * 테이블 정렬 훅 반환값
 */
export interface UseTableSortReturn {
  /**
   * 현재 정렬 상태
   */
  sort: ColumnSort | null;
  /**
   * 정렬 핸들러
   */
  handleSort: (key: string) => void;
  /**
   * 정렬된 데이터 (클라이언트 사이드 정렬 시)
   */
  sortedData: <T>(data: T[], getValue: (row: T, key: string) => unknown) => T[];
}

/** 숫자와 날짜는 수치로 비교하고, 비교할 수 없는 NaN은 값이 없는 것으로 본다. */
function toComparable(value: unknown): unknown {
  const comparable = value instanceof Date ? value.getTime() : value;
  return comparable == null || Number.isNaN(comparable) ? undefined : comparable;
}

/** 두 값의 순서. `sign`이 -1이면 내림차순이다. 값이 없는 행은 방향과 상관없이 뒤에 둔다. */
function compareValues(a: unknown, b: unknown, sign: 1 | -1): number {
  const [x, y] = [toComparable(a), toComparable(b)];
  if (x === undefined || y === undefined) return Number(x === undefined) - Number(y === undefined);
  if (typeof x === "number" && typeof y === "number") {
    if (x === y) return 0;
    return x < y ? -sign : sign;
  }
  return String(a).localeCompare(String(b), "ko", { numeric: true }) * sign;
}

/**
 * 테이블 정렬 훅
 * sort를 전달하면 null을 포함해 외부 상태를 사용하며 onSort로 변경을 요청한다.
 * 생략하면 initialSort에서 시작한다. serverSide에서는 데이터 순서를 바꾸지 않는다.
 *
 * @example
 * ```tsx
 * const { sort, handleSort, sortedData } = useTableSort({
 *   initialSort: { key: 'date', direction: 'desc' },
 * });
 * ```
 */
export function useTableSort({
  initialSort,
  sort: controlledSort,
  serverSide = false,
  onSort,
  cycle = "tri",
}: UseTableSortOptions = {}): UseTableSortReturn {
  const [internalSort, setSort] = useState<ColumnSort | null>(initialSort || null);
  const controlled = controlledSort !== undefined;
  const sort = controlled ? controlledSort : internalSort;

  const handleSort = useCallback(
    (key: string) => {
      const finalSort = nextSort(sort, key, cycle);

      if (!controlled) setSort(finalSort);

      // 서버 사이드 정렬 콜백 호출
      if ((serverSide || controlled) && onSort) {
        onSort(finalSort);
      }
    },
    [sort, controlled, serverSide, onSort, cycle]
  );

  const sortedData = useCallback(
    <T>(data: T[], getValue: (row: T, key: string) => unknown): T[] => {
      if (!sort || !sort.direction || serverSide) {
        return data;
      }

      const sign = sort.direction === "asc" ? 1 : -1;
      return [...data].sort((a, b) => compareValues(getValue(a, sort.key), getValue(b, sort.key), sign));
    },
    [sort, serverSide]
  );

  return {
    sort,
    handleSort,
    sortedData,
  };
}
