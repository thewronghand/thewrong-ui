import type { CSSProperties } from "react";

import { slot } from "@/components/_shared/slot";
import { usePresence } from "@/components/_shared/use-presence";
import { cn } from "@/lib/utils";

import type { TableColumn } from "../types";
import { getStickyHeaderCellClasses, getTableHeaderCellClasses } from "../utils";

interface HeaderFilterRowProps {
  open: boolean;
  columns: TableColumn<unknown>[];
  /** 선택 컬럼이 앞에 있으면 빈 칸을 하나 둔다. */
  hasSelectionColumn: boolean;
  stickyStyle: (key: string) => CSSProperties | undefined;
}

/** 헤더 아래의 필터 행. 닫히면 접히는 움직임이 끝난 뒤 사라진다. */
export function HeaderFilterRow({ open, columns, hasSelectionColumn, stickyStyle }: HeaderFilterRowProps) {
  const { isMounted, ref } = usePresence(open);
  if (!isMounted) return null;
  // 라벨이 아니라 입력을 담으므로 th로 두면 스크린리더가 컬럼 이름을 두 번 읽는다.
  const cellClasses = cn(getTableHeaderCellClasses(), "p-0 font-normal normal-case tracking-normal");
  return (
    <tr ref={ref} data-header-filter-row>
      {hasSelectionColumn && <td {...slot("table-header-cell")} className={cellClasses} />}
      {columns.map((column) => {
        const sticky = stickyStyle(column.key);
        return (
          <td
            key={column.key}
            {...slot("table-header-cell")}
            className={cn(
              cellClasses,
              sticky && getStickyHeaderCellClasses(),
              column.hideOnMobile && "hidden md:table-cell",
            )}
            style={sticky}
          >
            <div className="ui-motion-reveal grid">
              <div className="min-h-0 min-w-0 overflow-hidden">
                <div className="p-1">{column.headerFilter}</div>
              </div>
            </div>
          </td>
        );
      })}
    </tr>
  );
}
