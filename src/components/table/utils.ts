import type { CSSProperties, ReactNode } from "react";

import type { TableColumn, TableVariant, TableSize } from "./types";

/**
 * Table의 기본 클래스 (공통 스타일)
 */
export const getTableBaseClasses = (): string => {
  return `
    w-full
    border-collapse
    text-left
    table-fixed
  `
    .trim()
    .replace(/\s+/g, " ");
};

/**
 * Table 스타일 변형에 따른 Tailwind 클래스 매핑
 */
export const getTableVariantClasses = (
  variant: TableVariant = "default"
): string => {
  const variantMap: Record<TableVariant, string> = {
    default: "",
    bordered: "border border-border-default",
    // 다른 모양에도 옅은 줄무늬가 있다. striped는 그 색만 진하게 바꿔 줄마다 또렷이 갈린다.
    striped:
      "[--color-bg-table-row-odd:color-mix(in_srgb,var(--color-bg-muted)_50%,var(--color-bg-table-row-even))] [--color-bg-table-row-hover:var(--color-bg-muted)]",
  };

  return variantMap[variant];
};

/**
 * Table 크기에 따른 Tailwind 클래스 매핑.
 * 칸의 글자와 여백은 `ui-table-*`(component-utils.css)가 변수로 물려준다. 칸마다 크기를 넘기면 한 행만 빠져도 그 행의 크기가 달라진다.
 */
export const getTableSizeClasses = (size: TableSize = "medium"): string => {
  const sizeMap: Record<TableSize, string> = {
    small: "text-sm ui-table-small",
    medium: "text-base ui-table-medium",
    large: "text-lg ui-table-large",
  };

  return sizeMap[size];
};

/**
 * 컬럼 정렬에 따른 Tailwind 클래스 매핑
 */
export const getColumnAlignClasses = (
  align: "left" | "center" | "right" = "left"
): string => {
  const alignMap: Record<"left" | "center" | "right", string> = {
    left: "text-left justify-start",
    center: "text-center justify-center",
    right: "text-right justify-end",
  };

  return alignMap[align];
};

/**
 * 테이블 헤더 기본 클래스
 */
export const getTableHeaderClasses = (): string => {
  return `
    font-medium
    text-fg-muted
    text-sm
    uppercase
    tracking-wider
    bg-bg-table-header
    leading-tight
  `
    .trim()
    .replace(/\s+/g, " ");
};

/**
 * 테이블 헤더 셀 클래스 (패딩 최소화). 우측 보더로 컬럼 구분선.
 */
export const getTableHeaderCellClasses = (): string => {
  return `
    px-6
    py-(--table-size-head-pad-y)
    text-fg-muted
    text-(length:--table-size-head-font)
    font-medium
    leading-tight
    border-b border-r border-border-table-header
    whitespace-nowrap
    bg-bg-table-header
  `
    .trim()
    .replace(/\s+/g, " ");
};

/**
 * 테이블 셀 기본 클래스
 */
export const getTableCellClasses = (): string => {
  return `
    px-(--table-size-pad-x)
    py-(--table-size-pad-y)
    text-fg-default
    text-(length:--table-size-font)
    leading-tight
    border-b border-r border-border-table-cell
    whitespace-nowrap
    overflow-hidden
    text-ellipsis
  `
    .trim()
    .replace(/\s+/g, " ");
};

/**
 * 셀 잘림 없이 표시 — overflow-hidden/text-ellipsis 제거 버전.
 * MiniTable처럼 가로 스크롤로 컨텐츠 다 보여주는 컨텍스트용.
 */
export const getTableCellClassesNoTruncate = (): string => {
  return `
    px-(--table-size-pad-x)
    py-(--table-size-pad-y)
    text-fg-default
    text-(length:--table-size-font)
    leading-tight
    border-b border-r border-border-table-cell
    whitespace-nowrap
  `
    .trim()
    .replace(/\s+/g, " ");
};

/**
 * 고정 컬럼 셀. `left`는 useStickyColumns가 정한다.
 * 합쳐진 표 보더(border-collapse)는 고정된 셀을 따라오지 않아, 구분선이 사라지고 그 1px로 뒤의 글자가 비친다.
 * 그래서 오른쪽 보더를 빼고 셀 안에 구분선을 그린다. 이 표에서는 box-shadow가 셀에 그려지지 않는다.
 */
const STICKY_CELL_DIVIDER =
  "border-r-0 after:absolute after:inset-y-0 after:right-0 after:w-px after:content-['']";

export const getStickyHeaderCellClasses = (): string =>
  `sticky z-20 bg-bg-table-header ${STICKY_CELL_DIVIDER} after:bg-border-table-header`;

export const getStickyCellClasses = (): string =>
  `sticky z-10 bg-inherit ${STICKY_CELL_DIVIDER} after:bg-border-table-cell`;

/**
 * 스트라이프 행 스타일
 * 첫 번째(index 0): row-even(라이트 흰색), 두 번째(index 1): row-odd
 */
export const getStripedRowClasses = (index: number): string => {
  return index % 2 === 0
    ? "bg-bg-table-row-even hover:bg-bg-table-row-hover"
    : "bg-bg-table-row-odd hover:bg-bg-table-row-hover";
};

/**
 * 선택된 행 스타일
 */
export const getSelectedRowClasses = (): string => {
  // 좌측 인디케이터는 box-shadow inset로 그려서 셀 너비를 밀지 않게 한다.
  // 시맨틱 primary를 참조해 테마 변경에 따라간다.
  return `
    bg-bg-table-row-selected
    hover:bg-bg-table-row-selected-hover
    shadow-[inset_4px_0_0_0_var(--color-primary-indicator)]
  `
    .trim()
    .replace(/\s+/g, " ");
};

/**
 * 호버 가능한 행 스타일
 */
export const getHoverableRowClasses = (): string => {
  return `
    transition-colors duration-control
    cursor-pointer
  `
    .trim()
    .replace(/\s+/g, " ");
};

/** 페이지 사이즈 셀렉터 옵션. 현재 pageSize가 목록에 없으면 끼워 넣어 셀렉터가 비어 보이지 않게 한다. */
export function toPageSizeSelectOptions(options: number[], pageSize: number) {
  const sizes = options.includes(pageSize)
    ? options
    : [...options, pageSize].sort((a, b) => a - b);
  return sizes.map((size) => ({ value: String(size), label: String(size) }));
}

/** 표 바깥 상자의 높이. 숫자는 px로 읽는다. */
export function getContainerStyle(height?: string | number, maxHeight?: string | number): CSSProperties {
  const toCss = (value: string | number) => (typeof value === "number" ? `${value}px` : value);
  return {
    ...(height ? { height: toCss(height) } : {}),
    ...(maxHeight ? { maxHeight: toCss(maxHeight) } : {}),
  };
}

/** 셀에 그릴 내용. `accessor`가 없으면 컬럼 키와 이름이 같은 값을 쓴다. */
export function getCellContent(column: TableColumn<unknown>, row: unknown): ReactNode {
  return column.accessor ? column.accessor(row) : ((row as Record<string, unknown>)[column.key] as ReactNode);
}

/** 본문 셀의 폭과, 행 높이를 정했을 때 넘치는 내용을 자르는 스타일. */
export function getCellStyle(column: TableColumn<unknown>, width: string, rowHeight?: number): CSSProperties {
  return {
    width,
    minWidth: column.minWidth || 50,
    ...(rowHeight ? { height: `${rowHeight}px`, maxHeight: `${rowHeight}px`, overflow: "hidden" } : {}),
  };
}
