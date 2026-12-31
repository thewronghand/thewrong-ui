import type { CSSProperties } from "react";

import { SELECTION_LANE, type DataLane, type SelectionLane } from "./table-lanes";
import type { TableColumn } from "./types";

/** 펼침 화살표가 놓이는 자리. */
interface ToggleLane {
  kind: "toggle";
  key: string;
  width: string;
}

/** 컬럼을 모두 놓고 남는 폭을 채우는 자리. */
interface SpacerLane {
  kind: "spacer";
  key: string;
  width: string;
}

interface AccordionDataLane extends DataLane {
  /** 표의 끝이라 오른쪽 선을 긋지 않을 때의 클래스. */
  edge?: string;
}

/**
 * 아코디언 표를 세로로 나눈 자리. 컬럼 폭, 헤더, 본문, 빈 행이 모두 이 목록으로 칸을 그린다.
 * 화살표나 선택 칸을 한 곳에서만 빠뜨려 그 행이 밀리는 일을 막는다.
 */
export type AccordionLane = SelectionLane | ToggleLane | AccordionDataLane | SpacerLane;

const TOGGLE_LANE: ToggleLane = { kind: "toggle", key: "toggle", width: "36px" };
const SPACER_LANE: SpacerLane = { kind: "spacer", key: "spacer", width: "100%" };

interface BuildAccordionLanesOptions {
  columns: TableColumn<unknown>[];
  hasSelection: boolean;
  hasToggle: boolean;
  /** 마지막 컬럼의 오른쪽 선을 긋는지. */
  hasEndLine: boolean;
  getWidth: (key: string, width?: number | string) => string;
  getSticky: (key: string) => CSSProperties | undefined;
}

export function buildAccordionLanes({
  columns,
  hasSelection,
  hasToggle,
  hasEndLine,
  getWidth,
  getSticky,
}: BuildAccordionLanesOptions): AccordionLane[] {
  return [
    ...(hasSelection ? [SELECTION_LANE] : []),
    ...(hasToggle ? [TOGGLE_LANE] : []),
    ...columns.map((column, index): AccordionDataLane => ({
      kind: "data",
      // 앱이 정한 컬럼 키가 다른 자리의 키와 겹치지 않게 한다.
      key: `column:${column.key}`,
      width: getWidth(column.key, column.width),
      column,
      sticky: getSticky(column.key),
      visibility: column.hideOnMobile ? "hidden md:table-cell" : undefined,
      edge: index === columns.length - 1 && !hasEndLine ? "border-r-0" : undefined,
    })),
    SPACER_LANE,
  ];
}
