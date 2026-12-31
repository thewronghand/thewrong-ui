import { SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import type { RefObject } from "react";

import { GripVertical } from "@/components/_shared/icons";
import { slot } from "@/components/_shared/slot";
import { TableCheckbox } from "@/components/table-checkbox";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import type { useDisplaySort } from "../hooks/useDisplaySort";
import type { TableColumnsLayout } from "../hooks/useTableColumns";
import type { TableSelection } from "../hooks/useTableSelection";
import type { DataLane, GroupHeading } from "../table-lanes";
import {
  getCellStyle,
  getColumnAlignClasses,
  getStickyHeaderCellClasses,
  getTableHeaderCellClasses,
  getTableHeaderClasses,
} from "../utils";
import { ColumnResizeHandle } from "./ColumnResizeHandle";
import { GroupHeaderToggle } from "./GroupHeaderToggle";
import { HeaderFilterRow } from "./HeaderFilterRow";
import { SortableHeaderCell } from "./SortableHeaderCell";

type TableSorting = Pick<ReturnType<typeof useDisplaySort>, "canSort" | "sortState" | "renderSortHeader">;

interface TableHeadProps {
  theadRef: RefObject<HTMLTableSectionElement | null>;
  stickyHeader: boolean;
  layout: TableColumnsLayout;
  sorting: TableSorting;
  selection: TableSelection;
}

/** 표의 헤더. 그룹이 있으면 두 줄이 되고, 필터가 있으면 그 아래에 한 줄이 더 붙는다. */
export function TableHead({ theadRef, stickyHeader, layout, sorting, selection }: TableHeadProps) {
  // 그룹에 속하지 않은 칸은 두 줄에 걸친다.
  const rowSpan = layout.groupedLanes.length > 0 ? 2 : 1;
  return (
    <thead
      {...slot("table-header")}
      ref={theadRef}
      className={getTableHeaderClasses()}
      // 배경은 getTableHeaderClasses()의 bg-bg-table-header 토큰을 그대로 쓴다.
      // 과거 여기에 "white"를 하드코딩해, 다크모드에서 헤더 드래그로 셀이 자리를
      // 비우면 흰 배경이 드러나는 버그가 있었다.
      style={stickyHeader ? { position: "sticky", top: 0, zIndex: 20 } : { position: "relative" }}
    >
      <tr>
        <SortableContext items={layout.slotKeys} strategy={horizontalListSortingStrategy}>
          {layout.headerCells.map((cell) => {
            switch (cell.kind) {
              case "selection":
                return <SelectAllCell key={cell.key} rowSpan={rowSpan} selection={selection} />;
              case "group":
                return <GroupHeadingCell key={cell.key} heading={cell} layout={layout} />;
              case "data":
                return <ColumnHeaderCell key={cell.key} lane={cell} rowSpan={rowSpan} layout={layout} sorting={sorting} />;
            }
          })}
        </SortableContext>
      </tr>
      {layout.groupedLanes.length > 0 && (
        <tr>
          {layout.groupedLanes.map(({ key, column, width, visibility }) => (
            <th
              key={key}
              {...slot("table-header-cell")}
              aria-sort={sorting.sortState(column)}
              className={cn(getTableHeaderCellClasses(), getColumnAlignClasses(column.align ?? "center"), visibility)}
              style={getCellStyle(column, width)}
            >
              <div className="flex items-center justify-center w-full pr-1 pl-3 select-none">
                {sorting.renderSortHeader(column)}
              </div>
            </th>
          ))}
        </tr>
      )}
      <HeaderFilterRow open={layout.hasHeaderFilters} lanes={layout.lanes} />
    </thead>
  );
}

function SelectAllCell({ rowSpan, selection }: { rowSpan: number; selection: TableSelection }) {
  const messages = useMessages();
  return (
    <th
      {...slot("table-header-cell")}
      rowSpan={rowSpan}
      className={cn(getTableHeaderCellClasses(), getColumnAlignClasses("center"), "w-12 px-0")}
    >
      <div className="flex items-center justify-center">
        <TableCheckbox
          checked={selection.isAllSelected}
          onCheckedChange={selection.toggleAll}
          ariaLabel={messages.selectAll}
          focusOffsetClassName="ring-offset-bg-table-header"
        />
      </div>
    </th>
  );
}

/** 여러 컬럼을 묶은 제목. 그룹 자체는 항상 옮길 수 있다(시스템 컬럼 개념 없음). */
function GroupHeadingCell({ heading, layout }: { heading: GroupHeading; layout: TableColumnsLayout }) {
  const group = heading.slot;
  return (
    <SortableHeaderCell
      id={group.key}
      disabled={!layout.canReorder}
      as="th"
      colSpan={group.leafColumns.length}
      className={cn(
        getTableHeaderCellClasses(),
        getColumnAlignClasses("center"),
        "group/header-cell relative",
        group.hideOnMobile && "hidden md:table-cell",
      )}
    >
      {layout.canReorder && <ReorderGrip />}
      {group.collapse ? (
        <GroupHeaderToggle
          header={group.header}
          collapsed={group.collapse.collapsed}
          hiddenCount={group.collapse.hiddenCount}
          onToggle={() => layout.toggleGroup(group.key)}
          onRequiredWidthChange={(width) => layout.setCollapsedGroupWidth(group.key, width)}
        />
      ) : (
        <div className="flex items-center justify-center w-full pr-1 pl-3 select-none">
          <span>{group.header}</span>
        </div>
      )}
    </SortableHeaderCell>
  );
}

interface ColumnHeaderCellProps {
  lane: DataLane;
  rowSpan: number;
  layout: TableColumnsLayout;
  sorting: TableSorting;
}

function ColumnHeaderCell({ lane, rowSpan, layout, sorting }: ColumnHeaderCellProps) {
  const { column } = lane;
  // 시스템 컬럼은 프리셋 셀렉터에 노출되지 않고 위치도 고정이라 너비만 조절 가능하면 일관성이 깨진다.
  // 옮기기와 너비 조절을 함께 막는다.
  const isSystemColumn = column.excludeFromPreset === true;
  const canReorder = layout.canReorder && !isSystemColumn;
  return (
    <SortableHeaderCell
      id={column.key}
      disabled={!canReorder}
      as="th"
      aria-sort={sorting.sortState(column)}
      hasSortButton={sorting.canSort(column)}
      stickyKey={lane.sticky && column.key}
      rowSpan={rowSpan}
      className={cn(
        getTableHeaderCellClasses(),
        getColumnAlignClasses("center"),
        "group/header-cell relative",
        lane.sticky && getStickyHeaderCellClasses(),
        lane.visibility,
      )}
      style={{ ...lane.sticky, ...getCellStyle(column, lane.width) }}
    >
      {canReorder && <ReorderGrip />}
      <div className="flex items-center justify-center w-full pr-1 pl-3 select-none">
        {sorting.renderSortHeader(column)}
      </div>
      {!isSystemColumn && (
        <ColumnResizeHandle
          className="group/resize w-3 flex items-center justify-center"
          onResizeStart={(event) => layout.startResize(column.key, event)}
        >
          <span
            aria-hidden="true"
            className="h-1/2 w-0.5 rounded-full bg-transparent transition-colors group-hover/header-cell:bg-border-default group-hover/resize:!bg-primary-indicator group-active/resize:!bg-primary-hover"
          />
        </ColumnResizeHandle>
      )}
    </SortableHeaderCell>
  );
}

/** 끌어서 옮길 수 있는 헤더에 올리면 보이는 손잡이 그림. */
function ReorderGrip() {
  return (
    <span
      className="absolute left-0.5 top-1/2 -translate-y-1/2 text-fg-subtle opacity-0 transition-opacity group-hover/header-cell:opacity-100"
      aria-hidden="true"
    >
      <GripVertical className="h-3.5 w-3.5" />
    </span>
  );
}
