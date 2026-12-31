import type { RefObject } from "react";

import { slot } from "@/components/_shared/slot";
import { TableCheckbox } from "@/components/table-checkbox";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import type { TableBodyRow, TableRowsLayout } from "../hooks/useTableRows";
import type { TableSelection } from "../hooks/useTableSelection";
import type { TableLane } from "../table-lanes";
import {
  getCellContent,
  getCellStyle,
  getColumnAlignClasses,
  getHoverableRowClasses,
  getSelectedRowClasses,
  getStickyCellClasses,
  getStripedRowClasses,
  getTableCellClasses,
} from "../utils";

interface TableBodyProps {
  tbodyRef: RefObject<HTMLTableSectionElement | null>;
  lanes: TableLane[];
  rows: TableRowsLayout;
  rowHeight?: number;
  selection: TableSelection;
  onRowClick?: (row: unknown, index: number) => void;
}

/** 표의 본문. 가상화하면 그리지 않은 행만큼 앞뒤를 비우고, 채우기가 켜져 있으면 남는 자리에 빈 행을 그린다. */
export function TableBody({ tbodyRef, lanes, rows, rowHeight, selection, onRowClick }: TableBodyProps) {
  const { bodyRows, topSpacerHeight, bottomSpacerHeight, filler } = rows;
  return (
    <tbody ref={tbodyRef}>
      <SpacerRow height={topSpacerHeight} colSpan={lanes.length} />
      {bodyRows.map((bodyRow) => (
        <DataRow
          key={bodyRow.index}
          {...bodyRow}
          lanes={lanes}
          rowHeight={rowHeight}
          selection={selection}
          onRowClick={onRowClick}
        />
      ))}
      <SpacerRow height={bottomSpacerHeight} colSpan={lanes.length} />
      {Array.from({ length: filler.count }, (_, i) => (
        <EmptyRow key={`empty-${i}`} index={filler.startIndex + i} lanes={lanes} height={filler.height} />
      ))}
    </tbody>
  );
}

function SpacerRow({ height, colSpan }: { height: number; colSpan: number }) {
  if (height <= 0) return null;
  return (
    <tr aria-hidden="true" style={{ height }}>
      <td colSpan={colSpan} className="p-0" />
    </tr>
  );
}

type DataRowProps = TableBodyRow & Omit<TableBodyProps, "tbodyRef" | "rows">;

function DataRow({ row, index, virtualProps, lanes, rowHeight, selection, onRowClick }: DataRowProps) {
  const isSelected = selection.isRowSelected(row);
  return (
    <tr
      {...virtualProps}
      {...slot("table-row", { selected: isSelected, interactive: Boolean(onRowClick), empty: false })}
      className={cn(
        getStripedRowClasses(index),
        "group/table-row",
        isSelected && getSelectedRowClasses(),
        onRowClick && getHoverableRowClasses(),
      )}
      onClick={() => onRowClick?.(row, index)}
      style={rowHeight ? { height: `${rowHeight}px` } : undefined}
    >
      {lanes.map((lane) => {
        if (lane.kind === "selection")
          return <SelectRowCell key={lane.key} row={row} index={index} isSelected={isSelected} selection={selection} />;
        const { column, sticky } = lane;
        return (
          <td
            key={lane.key}
            {...slot("table-cell")}
            className={cn(
              getTableCellClasses(),
              getColumnAlignClasses(column.align),
              sticky && getStickyCellClasses(),
              lane.visibility,
            )}
            style={{ ...sticky, ...getCellStyle(column, lane.width, rowHeight) }}
          >
            {getCellContent(column, row)}
          </td>
        );
      })}
    </tr>
  );
}

/** 체크박스의 포커스 링과 체크박스 사이로 비치는 색. 행의 배경과 같아야 한다. */
const getRowRingOffsetClasses = (index: number, isSelected: boolean): string => {
  if (isSelected)
    return "ring-offset-bg-table-row-selected group-hover/table-row:ring-offset-bg-table-row-selected-hover";
  return index % 2 === 0
    ? "ring-offset-bg-table-row-even group-hover/table-row:ring-offset-bg-table-row-hover"
    : "ring-offset-bg-table-row-odd group-hover/table-row:ring-offset-bg-table-row-hover";
};

interface SelectRowCellProps {
  row: unknown;
  index: number;
  isSelected: boolean;
  selection: TableSelection;
}

function SelectRowCell({ row, index, isSelected, selection }: SelectRowCellProps) {
  const messages = useMessages();
  const dragProps = selection.getDragProps?.(index);
  return (
    <td
      {...slot("table-cell")}
      className={cn(
        getTableCellClasses(),
        getColumnAlignClasses("center"),
        // 포커스 링이 좁은 행 경계에서 잘리지 않도록 한다.
        "relative w-12 select-none overflow-visible focus-within:z-10",
      )}
      onClick={(event) => event.stopPropagation()}
      {...dragProps}
    >
      <div className="flex items-center justify-center">
        <TableCheckbox
          checked={isSelected}
          onCheckedChange={(checked) => selection.selectRow(row, checked)}
          // 끌 수 있으면 누르는 것도 칸이 받는다.
          pointerEventsNone={dragProps !== undefined}
          ariaLabel={messages.selectRow}
          focusOffsetClassName={getRowRingOffsetClasses(index, isSelected)}
        />
      </div>
    </td>
  );
}

/** 행이 적을 때 남는 높이를 채우는 행. */
function EmptyRow({ index, lanes, height }: { index: number; lanes: TableLane[]; height?: number }) {
  const heightStyle = height ? { height: `${height}px` } : undefined;
  return (
    <tr
      {...slot("table-row", { selected: false, interactive: false, empty: true })}
      data-empty-row
      aria-hidden="true"
      className={getStripedRowClasses(index)}
      style={heightStyle}
    >
      {lanes.map((lane) =>
        lane.kind === "selection" ? (
          <td
            key={lane.key}
            {...slot("table-cell")}
            className={cn(getTableCellClasses(), "w-12")}
            style={heightStyle}
          />
        ) : (
          <td
            key={lane.key}
            {...slot("table-cell")}
            className={cn(getTableCellClasses(), lane.visibility)}
            style={{ ...getCellStyle(lane.column, lane.width), ...heightStyle }}
          />
        ),
      )}
    </tr>
  );
}
