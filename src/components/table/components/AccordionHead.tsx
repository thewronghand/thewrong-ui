import { SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import type { MouseEvent, RefObject } from "react";

import { slot } from "@/components/_shared/slot";
import { Checkbox } from "@/components/checkbox";
import { cn } from "@/lib/utils";

import type { AccordionLane } from "../accordion-lanes";
import type { useDisplaySort } from "../hooks/useDisplaySort";
import type { DataLane } from "../table-lanes";
import {
  getCellStyle,
  getColumnAlignClasses,
  getStickyHeaderCellClasses,
  getTableHeaderCellClasses,
  getTableHeaderClasses,
} from "../utils";
import { ColumnResizeHandle } from "./ColumnResizeHandle";
import { SortableHeaderCell } from "./SortableHeaderCell";

interface AccordionHeadProps {
  theadRef: RefObject<HTMLTableSectionElement | null>;
  stickyHeader: boolean;
  lanes: AccordionLane[];
  canReorder: boolean;
  sorting: Pick<ReturnType<typeof useDisplaySort>, "canSort" | "sortState" | "renderSortHeader">;
  selection: { isAllSelected: boolean; toggleAll: () => void };
  startResize: (key: string, event: MouseEvent) => void;
}

export function AccordionHead({ theadRef, stickyHeader, lanes, selection, ...column }: AccordionHeadProps) {
  return (
    <thead
      {...slot("table-header")}
      ref={theadRef}
      className={getTableHeaderClasses()}
      style={stickyHeader ? { position: "sticky", top: 0, zIndex: 20 } : { position: "relative" }}
    >
      <tr>
        <SortableContext
          items={lanes.flatMap((lane) => (lane.kind === "data" ? [lane.column.key] : []))}
          strategy={horizontalListSortingStrategy}
        >
          {lanes.map((lane) => {
            switch (lane.kind) {
              case "selection":
                return (
                  <th
                    key={lane.key}
                    {...slot("table-header-cell")}
                    className={cn(getTableHeaderCellClasses(), getColumnAlignClasses("center"), "border-r-0 w-12")}
                  >
                    <Checkbox.Circle
                      id="accordion-table-select-all"
                      size={20}
                      checked={selection.isAllSelected}
                      onCheckedChange={selection.toggleAll}
                    />
                  </th>
                );
              case "toggle":
                return (
                  <th
                    key={lane.key}
                    {...slot("table-header-cell")}
                    aria-hidden="true"
                    className={cn(getTableHeaderCellClasses(), "border-r-0")}
                    style={{ width: lane.width }}
                  />
                );
              case "data":
                return <ColumnHeaderCell key={lane.key} lane={lane} {...column} />;
              case "spacer":
                return (
                  <th
                    key={lane.key}
                    {...slot("table-header-cell")}
                    aria-hidden="true"
                    className="bg-bg-table-header border-b border-l border-border-table-header"
                  />
                );
            }
          })}
        </SortableContext>
      </tr>
    </thead>
  );
}

type ColumnHeaderCellProps = { lane: DataLane } & Pick<AccordionHeadProps, "canReorder" | "sorting" | "startResize">;

function ColumnHeaderCell({ lane, canReorder, sorting, startResize }: ColumnHeaderCellProps) {
  const { column } = lane;
  // 시스템 컬럼은 위치 고정 + 프리셋 셀렉터 비노출 — 리사이즈도 막아 일관성 유지.
  const isSystemColumn = column.excludeFromPreset === true;
  return (
    <SortableHeaderCell
      id={column.key}
      disabled={!canReorder || isSystemColumn}
      as="th"
      aria-sort={sorting.sortState(column)}
      hasSortButton={sorting.canSort(column)}
      stickyKey={column.sticky ? column.key : undefined}
      className={cn(
        getTableHeaderCellClasses(),
        getColumnAlignClasses("center"),
        "relative",
        column.sticky && getStickyHeaderCellClasses(),
        lane.visibility,
      )}
      style={{ ...lane.sticky, ...getCellStyle(column, lane.width) }}
    >
      <div className="flex items-center justify-center w-full pr-1 select-none">
        {sorting.renderSortHeader(column)}
      </div>
      {!isSystemColumn && (
        <ColumnResizeHandle
          className="w-4 hover:bg-primary-indicator/30 active:bg-primary-indicator/50"
          onResizeStart={(event) => startResize(column.key, event)}
        />
      )}
    </SortableHeaderCell>
  );
}
