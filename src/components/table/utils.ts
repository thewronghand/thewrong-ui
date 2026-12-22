import type { TableVariant, TableSize } from "./types";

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
    striped: "",
  };

  return variantMap[variant];
};

/**
 * Table 크기에 따른 Tailwind 클래스 매핑
 */
export const getTableSizeClasses = (size: TableSize = "medium"): string => {
  const sizeMap: Record<TableSize, string> = {
    small: "text-sm",
    medium: "text-base",
    large: "text-lg",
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
    py-1.5
    text-fg-muted
    text-sm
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
    px-3
    py-0.5
    text-fg-default
    text-xs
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
    px-3
    py-0.5
    text-fg-default
    text-xs
    leading-tight
    border-b border-r border-border-table-cell
    whitespace-nowrap
  `
    .trim()
    .replace(/\s+/g, " ");
};

/**
 * 스트라이프 행 스타일
 * 첫 번째(index 0): row-even(라이트 흰색), 두 번째(index 1): row-odd — avocado와 같은 위상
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
