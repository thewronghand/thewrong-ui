import type { CSSProperties } from "react";

import type { ColumnSlot } from "./column-group-utils";
import type { TableColumn } from "./types";

/** 선택 체크박스가 놓이는 자리. */
export interface SelectionLane {
  kind: "selection";
  key: string;
  width: string;
}

/** 데이터 컬럼 하나가 놓이는 자리. */
export interface DataLane {
  kind: "data";
  key: string;
  width: string;
  column: TableColumn<unknown>;
  /** 고정 컬럼일 때만 있다. */
  sticky?: CSSProperties;
  /** 모바일에서 숨길 때의 클래스. 헤더부터 빈 행까지 같은 자리의 칸이 함께 쓴다. */
  visibility?: string;
}

/**
 * 표를 세로로 나눈 자리. 컬럼 폭, 헤더, 필터 행, 본문, 빈 행이 모두 이 목록으로 칸을 그린다.
 * 행마다 선택 칸을 따로 챙기면 한 곳만 빠져도 그 행이 한 칸씩 밀린다. 목록에 넣어 두면 `kind`를 가르지 않고는 그릴 수 없다.
 */
export type TableLane = SelectionLane | DataLane;

/** 여러 자리에 걸치는 그룹 제목. */
export interface GroupHeading {
  kind: "group";
  key: string;
  slot: ColumnSlot<unknown>;
}

export type HeaderCell = TableLane | GroupHeading;

export interface TableLanes {
  /** 왼쪽부터 놓은 모든 자리. */
  lanes: TableLane[];
  /** 헤더 첫 행. 그룹에 속한 자리 대신 그룹 제목이 온다. */
  headerCells: HeaderCell[];
  /** 헤더 둘째 행. 그룹에 속한 자리만 있고, 그룹이 없으면 비어 있다. */
  groupedLanes: DataLane[];
}

export const SELECTION_LANE: SelectionLane = { kind: "selection", key: "selection", width: "48px" };

export interface LaneStyles {
  getWidth: (key: string, width?: number | string) => string;
  getSticky: (key: string) => CSSProperties | undefined;
}

/** 컬럼이 놓이는 자리를 만든다. 자리 목록으로 그리는 표는 모두 이것을 쓴다. */
export function toDataLane(column: TableColumn<unknown>, { getWidth, getSticky }: LaneStyles): DataLane {
  return {
    kind: "data",
    // 앱이 정한 컬럼 키가 다른 자리의 키와 겹치지 않게 한다.
    key: `column:${column.key}`,
    width: getWidth(column.key, column.width),
    column,
    sticky: getSticky(column.key),
    visibility: column.hideOnMobile ? "hidden md:table-cell" : undefined,
  };
}

interface BuildLanesOptions extends LaneStyles {
  slots: ColumnSlot<unknown>[];
  hasSelection: boolean;
}

export function buildLanes({ slots, hasSelection, ...styles }: BuildLanesOptions): TableLanes {
  const result: TableLanes = { lanes: [], headerCells: [], groupedLanes: [] };
  if (hasSelection) {
    result.lanes.push(SELECTION_LANE);
    result.headerCells.push(SELECTION_LANE);
  }
  for (const slot of slots) {
    const slotLanes = slot.leafColumns.map((column) => toDataLane(column, styles));
    result.lanes.push(...slotLanes);
    if (slot.kind === "group") {
      result.headerCells.push({ kind: "group", key: `group:${slot.key}`, slot });
      result.groupedLanes.push(...slotLanes);
    } else {
      result.headerCells.push(...slotLanes);
    }
  }
  return result;
}

/** 폭(px)을 더한다. `%`처럼 숫자로 시작하는 값은 그 숫자를, 읽을 수 없는 값은 0을 더한다. */
export function sumWidths(widths: string[]): number {
  return widths.reduce((sum, value) => {
    const width = parseFloat(value);
    return sum + (Number.isFinite(width) ? width : 0);
  }, 0);
}
