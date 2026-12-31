import { useMemo } from "react";

import { useMediaQuery } from "@/hooks/useMediaQuery";

import type { TableColumn } from "../types";

/** 칸에 붙는 `hidden md:table-cell`과 같은 경계. */
const NARROW_QUERY = "(width < 48rem)";

/**
 * `hideOnMobile`을 숨길 만큼 화면이 좁은지. 서버에서는 false다.
 * 칸만 CSS로 숨기면 `<col>`과 `colSpan`, 표의 너비에는 남아 뒤 컬럼의 폭이 밀린다. 그래서 컬럼을 목록에서 뺀다.
 * 칸의 CSS는 서버가 그린 화면에서 숨길 컬럼이 잠깐 보이지 않게 남겨 둔다.
 */
export const useIsTableNarrow = () => useMediaQuery(NARROW_QUERY);

/** 지금 화면에 그릴 컬럼. `hidden`과, 좁은 화면이면 `hideOnMobile`을 뺀다. */
export function useShownColumns(columns: TableColumn<unknown>[]) {
  const isNarrow = useIsTableNarrow();
  return useMemo(
    () => columns.filter((column) => !column.hidden && !(isNarrow && column.hideOnMobile)),
    [columns, isNarrow],
  );
}
