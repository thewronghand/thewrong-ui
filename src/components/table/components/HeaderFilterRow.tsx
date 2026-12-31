import { slot } from "@/components/_shared/slot";
import { usePresence } from "@/components/_shared/use-presence";
import { cn } from "@/lib/utils";

import type { TableLane } from "../table-lanes";
import { getStickyHeaderCellClasses, getTableHeaderCellClasses } from "../utils";

interface HeaderFilterRowProps {
  open: boolean;
  lanes: TableLane[];
}

/** 헤더 아래의 필터 행. 닫히면 접히는 움직임이 끝난 뒤 사라진다. */
export function HeaderFilterRow({ open, lanes }: HeaderFilterRowProps) {
  const { isMounted, ref } = usePresence(open);
  if (!isMounted) return null;
  // 라벨이 아니라 입력을 담으므로 th로 두면 스크린리더가 컬럼 이름을 두 번 읽는다.
  const cellClasses = cn(getTableHeaderCellClasses(), "p-0 font-normal normal-case tracking-normal");
  return (
    <tr ref={ref} data-header-filter-row>
      {lanes.map((lane) => {
        // 선택 컬럼에는 필터가 없어 빈 칸을 둔다.
        if (lane.kind === "selection")
          return <td key={lane.key} {...slot("table-header-cell")} className={cellClasses} />;
        return (
          <td
            key={lane.key}
            {...slot("table-header-cell")}
            className={cn(cellClasses, lane.sticky && getStickyHeaderCellClasses(), lane.visibility)}
            style={lane.sticky}
          >
            <div className="ui-motion-reveal grid">
              <div className="min-h-0 min-w-0 overflow-hidden">
                <div className="p-1">{lane.column.headerFilter}</div>
              </div>
            </div>
          </td>
        );
      })}
    </tr>
  );
}
