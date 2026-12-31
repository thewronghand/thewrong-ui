import { Fragment, type MouseEvent, type ReactNode, type RefObject } from "react";

import { ChevronRight } from "@/components/_shared/icons";
import { inertProps } from "@/components/_shared/inert";
import { slot } from "@/components/_shared/slot";
import { Checkbox } from "@/components/checkbox";
import { cn } from "@/lib/utils";

import type { AccordionLane } from "../accordion-lanes";
import type { AccordionExpandable } from "../accordion-table";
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

/** 체크박스와 화살표의 칸은 폭이 고정이라, 좌우 여백이 `size`를 따르면 큰 표에서 내용이 넘친다. */
const CONTROL_CELL = "border-r-0 px-3";
const SPACER_CELL = "border-b border-l border-border-table-cell bg-transparent";

/** 펼친 내용을 그리는 데 필요한 것. 펼칠 수 있는 표에만 있다. */
export interface AccordionDetail {
  expandable: AccordionExpandable<unknown>;
  /** 가로로 스크롤해도 붙어 있을 때의 폭(px). 붙이지 않으면 없고, 재기 전이면 0이다. */
  stickyWidth?: number;
}

interface AccordionBodyProps {
  tbodyRef: RefObject<HTMLTableSectionElement | null>;
  lanes: AccordionLane[];
  rows: unknown[];
  rowHeight?: number;
  /** 남는 자리에 그릴 빈 행. */
  filler: { count: number; height?: number };
  isRowSelected: (row: unknown) => boolean;
  onRowSelect?: (row: unknown, selected: boolean) => void;
  onRowClick?: (row: unknown, index: number) => void;
  detail?: AccordionDetail;
}

export function AccordionBody({ tbodyRef, rows, filler, isRowSelected, detail, ...shared }: AccordionBodyProps) {
  return (
    <tbody ref={tbodyRef}>
      {rows.map((row, index) => {
        const expansion = detail && toExpansion(detail.expandable, row);
        return (
          // 펼칠 수 있게 되거나 없게 되어도 행을 다시 만들지 않도록 늘 같은 자리에 그린다.
          <Fragment key={index}>
            <DataRow {...shared} row={row} index={index} isSelected={isRowSelected(row)} expansion={expansion} />
            {detail && expansion && (
              <DetailRow isExpanded={expansion.isExpanded} colSpan={shared.lanes.length} stickyWidth={detail.stickyWidth}>
                {detail.expandable.renderRow(row)}
              </DetailRow>
            )}
          </Fragment>
        );
      })}
      {Array.from({ length: filler.count }, (_, i) => (
        <EmptyRow key={`empty-${i}`} index={rows.length + i} lanes={shared.lanes} height={filler.height} />
      ))}
    </tbody>
  );
}

interface Expansion {
  isExpanded: boolean;
  toggle: () => void;
}

function toExpansion(expandable: AccordionExpandable<unknown>, row: unknown): Expansion {
  const id = expandable.getRowId(row);
  return { isExpanded: expandable.expandedIds.has(id), toggle: () => expandable.onToggle(id) };
}

/**
 * 셀 안의 누를 것(button/a/input/select/textarea/label)을 눌렀는지. 그때는 자기 핸들러만 돌고 행은 반응하지 않는다.
 * 행 자신도 `role="button"`이라, 행을 바로 누른 것은 치지 않는다.
 */
function isOnControl({ target, currentTarget }: MouseEvent<HTMLElement>): boolean {
  if (target === currentTarget) return false;
  const control = (target as HTMLElement).closest("button, a, input, select, textarea, label");
  return !!control && currentTarget.contains(control);
}

interface DataRowProps extends Pick<AccordionBodyProps, "lanes" | "rowHeight" | "onRowSelect" | "onRowClick"> {
  row: unknown;
  index: number;
  isSelected: boolean;
  /** 펼칠 수 있는 행에만 있다. */
  expansion?: Expansion;
}

function DataRow({ row, index, isSelected, lanes, rowHeight, onRowSelect, onRowClick, expansion }: DataRowProps) {
  const isInteractive = Boolean(onRowClick) || Boolean(expansion);
  return (
    <tr
      {...slot("table-row", { selected: isSelected, interactive: isInteractive, empty: false })}
      className={cn(
        getStripedRowClasses(index),
        isSelected && getSelectedRowClasses(),
        isInteractive && getHoverableRowClasses(),
      )}
      onClick={(event) => {
        if (isOnControl(event)) return;
        onRowClick?.(row, index);
        expansion?.toggle();
      }}
      {...(expansion && {
        role: "button",
        tabIndex: 0,
        "aria-expanded": expansion.isExpanded,
        onKeyDown: (event) => {
          if (event.key !== " " && event.key !== "Enter") return;
          event.preventDefault();
          expansion.toggle();
        },
      })}
      style={rowHeight ? { height: `${rowHeight}px` } : undefined}
    >
      {lanes.map((lane) => {
        switch (lane.kind) {
          case "selection":
            return (
              <td
                key={lane.key}
                {...slot("table-cell")}
                className={cn(getTableCellClasses(), getColumnAlignClasses("center"), CONTROL_CELL, "w-12")}
                onClick={(event) => event.stopPropagation()}
              >
                <Checkbox.Circle size={20} checked={isSelected} onCheckedChange={(checked) => onRowSelect?.(row, checked)} />
              </td>
            );
          case "toggle":
            return (
              <td
                key={lane.key}
                {...slot("table-cell")}
                className={cn(getTableCellClasses(), getColumnAlignClasses("center"), CONTROL_CELL)}
                style={{ width: lane.width }}
              >
                <ChevronRight
                  aria-hidden="true"
                  className={cn(
                    "mx-auto h-4 w-4 text-fg-muted hover:text-fg-default transition-transform duration-control",
                    expansion?.isExpanded && "rotate-90",
                  )}
                />
              </td>
            );
          case "data":
            return (
              <td
                key={lane.key}
                {...slot("table-cell")}
                className={cn(
                  getTableCellClasses(),
                  getColumnAlignClasses(lane.column.align),
                  lane.edge,
                  lane.column.sticky && getStickyCellClasses(),
                  lane.visibility,
                )}
                style={{ ...lane.sticky, ...getCellStyle(lane.column, lane.width, rowHeight) }}
              >
                {getCellContent(lane.column, row)}
              </td>
            );
          case "spacer":
            return <td key={lane.key} {...slot("table-cell")} aria-hidden="true" className={SPACER_CELL} />;
        }
      })}
    </tr>
  );
}

interface DetailRowProps {
  isExpanded: boolean;
  colSpan: number;
  stickyWidth?: number;
  children: ReactNode;
}

/**
 * 펼친 내용. 가로로 스크롤해도 따라오려면 sticky가 `overflow: hidden` 안에 갇히면 안 된다.
 * 폭을 스크롤 영역에 맞춘 sticky 래퍼를 두고, 그 안에서 grid의 0fr↔1fr로 펼친다. Collapsible은 바깥이 `overflow: hidden`이라 쓰지 않는다.
 */
function DetailRow({ isExpanded, colSpan, stickyWidth, children }: DetailRowProps) {
  return (
    <tr data-expanded-row className="bg-bg-surface">
      <td colSpan={colSpan} className="p-0 border-b border-border-table-cell text-fg-default">
        <div
          className={stickyWidth === undefined ? undefined : "sticky left-0"}
          style={stickyWidth ? { width: `${stickyWidth}px` } : undefined}
        >
          <div
            className="grid transition-[grid-template-rows,opacity] duration-control ease-out"
            style={isExpanded ? { gridTemplateRows: "1fr", opacity: 1 } : { gridTemplateRows: "0fr", opacity: 0 }}
            aria-hidden={!isExpanded}
            {...inertProps(!isExpanded)}
          >
            <div className="overflow-hidden">{children}</div>
          </div>
        </div>
      </td>
    </tr>
  );
}

/** 행이 적을 때 남는 높이를 채우는 행. */
function EmptyRow({ index, lanes, height }: { index: number; lanes: AccordionLane[]; height?: number }) {
  const heightStyle = height ? { height: `${height}px` } : undefined;
  return (
    <tr
      {...slot("table-row", { selected: false, interactive: false, empty: true })}
      data-empty-row
      aria-hidden="true"
      className={getStripedRowClasses(index)}
      style={heightStyle}
    >
      {lanes.map((lane) => {
        switch (lane.kind) {
          case "selection":
            return <td key={lane.key} {...slot("table-cell")} className={cn(getTableCellClasses(), "border-r-0 w-12")} style={heightStyle} />;
          case "toggle":
            return <td key={lane.key} {...slot("table-cell")} className={cn(getTableCellClasses(), "border-r-0")} style={{ width: lane.width, ...heightStyle }} />;
          case "data":
            return (
              <td
                key={lane.key}
                {...slot("table-cell")}
                className={cn(getTableCellClasses(), lane.edge, lane.visibility)}
                style={{ ...getCellStyle(lane.column, lane.width), ...heightStyle }}
              />
            );
          case "spacer":
            return <td key={lane.key} {...slot("table-cell")} aria-hidden="true" className={SPACER_CELL} style={heightStyle} />;
        }
      })}
    </tr>
  );
}
