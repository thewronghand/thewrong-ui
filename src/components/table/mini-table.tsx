import { forwardRef, useMemo, useRef } from "react";

import { slot } from "@/components/_shared/slot";
import { LoadingSpinner } from "@/components/loading-spinner";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { TableStatus } from "./components/TableStatus";
import { useFillEmptyRows } from "./hooks/useFillEmptyRows";
import type { TableColumn } from "./types";
import {
  getColumnAlignClasses,
  getHoverableRowClasses,
  getStripedRowClasses,
  getTableBaseClasses,
  getTableCellClassesNoTruncate,
  getTableHeaderCellClasses,
  getTableHeaderClasses,
  getTableSizeClasses,
  getTableVariantClasses,
} from "./utils";

import type { TableSize, TableVariant } from "./types";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

export interface MiniTableProps<T>
  extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** 행 데이터. */
  data: T[];
  /** 컬럼 정의 — `TableColumn`과 동일 타입이지만 sortable/sticky 등 일부 옵션은 무시한다. */
  columns: TableColumn<T>[];
  /** 처음 불러오는 중이면 표 대신 로딩을 보인다. */
  loading?: boolean;
  /** 다시 불러오는 중임을 표시하고 기존 행을 유지한다. */
  isFetching?: boolean;
  /** 행이 없을 때의 문구. */
  emptyMessage?: string;
  /** 조회 실패 메시지. 보여 줄 행이 없을 때 `emptyMessage` 대신 나온다. */
  errorMessage?: string;
  /** 다시 시도 버튼을 눌렀을 때. `errorMessage`와 함께 준다. */
  onRetry?: () => void;
  /** 행 높이(px). */
  rowHeight?: number;
  /** 표 영역의 높이. */
  height?: number | string;
  /** 표 모양. @default "default" */
  variant?: TableVariant;
  /** 셀 크기. @default "medium" */
  size?: TableSize;
  /** 행 부족 시 빈 행으로 채워 컨테이너 높이 유지. @default true */
  fillEmptyRows?: boolean;
  /** 행 클릭 핸들러 — 상세 드릴다운 등. */
  onRowClick?: (row: T, index: number) => void;
  /** footer 영역 (페이지네이션 등). */
  footerSlot?: ReactNode;
  /**
   * 행의 React key 추출. 데이터가 변경되는 페이지네이션 컨텍스트에서 stale 상태 재사용을 막는다.
   * 미지정 시 index를 사용(데이터가 정적인 경우만 안전).
   */
  getRowKey?: (row: T, index: number) => string | number;
  /** 테스트용 id. */
  "data-testid"?: string;
}

/**
 * MiniTable — 통계 카드/요약 카드용 단순 표.
 *
 * Table과의 차이:
 * - 헤더 DnD / 리사이즈 / grip / 컬럼 프리셋 / 정렬 없음
 * - 행 선택 / 체크박스 / 드래그 멀티선택 없음
 * - sticky 헤더 / 가상화 없음
 * - 우측 더미 컬럼 없음 — 컬럼 너비 합이 부족하면 마지막 컬럼이 잔여폭 흡수
 * - 본문 컨테이너는 `overflow-x: auto; overflow-y: hidden` 고정 — 통계 카드에서 행 수가
 *   정확히 표시되고, 가로 스크롤바가 컨테이너 높이를 깎아 의도치 않은 세로 스크롤이 생기는 걸 방지
 *
 * **사용 시 주의**: `table-layout: auto`라 컬럼 width는 콘텐츠 우선. 짧은 라벨 + 고정 데이터
 * 패턴(투자 변동 이력 등)에 적합. 컬럼별 콘텐츠 길이 편차가 큰 페이지에 재사용할 때는
 * 미리 한 번 다양한 데이터 모양으로 시각 검증.
 */
export const MiniTable = forwardRef<
  HTMLDivElement,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  MiniTableProps<any>
>(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (props: MiniTableProps<any>, ref: React.ForwardedRef<HTMLDivElement>) => {
    const messages = useMessages();
    const {
      data,
      columns,
      loading = false,
      isFetching = false,
      emptyMessage,
      errorMessage,
      onRetry,
      rowHeight,
      height,
      variant = "default",
      size = "medium",
      fillEmptyRows = true,
      onRowClick,
      footerSlot,
      getRowKey,
      className = "",
      "data-testid": testId,
      ...restProps
    } = props;

    const tableRef = useRef<HTMLTableElement>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const theadRef = useRef<HTMLTableSectionElement>(null);
    const tbodyRef = useRef<HTMLTableSectionElement>(null);

    const visibleColumns = useMemo(
      () => columns.filter((col) => !col.hidden),
      [columns],
    );

    const baseClasses = getTableBaseClasses();
    const variantClasses = getTableVariantClasses(variant);
    const sizeClasses = getTableSizeClasses(size);

    const containerStyle = useMemo(() => {
      const style: React.CSSProperties = {};
      if (height) {
        style.height = typeof height === "number" ? `${height}px` : height;
      }
      return style;
    }, [height]);

    const { emptyRowCount, measuredRowHeight } = useFillEmptyRows({
      enabled: fillEmptyRows,
      containerRef: scrollContainerRef,
      theadRef,
      tbodyRef,
      excludeRowsSelector: "tr:not([data-empty-row])",
      remainingMode: "sum-real-rows",
      deps: [data, visibleColumns],
    });

    const getRowClasses = (_row: unknown, index: number) => {
      const classes: string[] = [getStripedRowClasses(index)];
      if (onRowClick) classes.push(getHoverableRowClasses());
      return cn(classes);
    };

    if (loading) {
      return (
        <div
          ref={ref}
          className={cn("flex items-center justify-center p-8 flex-1", className)}
          style={containerStyle}
          data-testid={testId}
          {...restProps}
        >
          <LoadingSpinner className="min-h-0" />
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(
          "relative flex flex-col min-h-0 gap-4 md:gap-5 xl:gap-6",
          className,
        )}
        style={containerStyle}
        data-testid={testId}
        {...restProps}
      >
        <div className="flex flex-1 flex-col min-h-0 gap-4 md:gap-5 xl:gap-6">
          <div className="relative flex flex-1 flex-col min-h-0">
            <div
              className={cn(
                "pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-bg-surface/60 backdrop-blur-[2px] transition-opacity duration-(--duration-fast)",
                isFetching ? "opacity-100" : "opacity-0",
              )}
              {...(isFetching
                ? { role: "status", "aria-live": "polite" as const }
                : { "aria-hidden": true as const })}
            >
              <LoadingSpinner message="" className="min-h-0" />
            </div>
            <div
              ref={scrollContainerRef}
              className="ui-scrollbar overflow-x-auto overflow-y-hidden flex-1 bg-bg-page"
            >
              {data.length === 0 ? (
                <TableStatus emptyMessage={emptyMessage ?? messages.noData} errorMessage={errorMessage} onRetry={onRetry} />
              ) : (
                <table
                  {...slot("table", { variant, size })}
                  ref={tableRef}
                  // table-fixed는 base에 박혀있어 inline style만으론 못 이김 → 명시 클래스로 override.
                  className={cn(
                    baseClasses,
                    variantClasses,
                    sizeClasses,
                    "!table-auto",
                  )}
                  style={{ minWidth: "100%" }}
                >
                  <colgroup>
                    {visibleColumns.map((column, idx) => {
                      // 마지막 컬럼은 width 미지정 → 잔여폭 흡수 (table-layout: fixed 기준).
                      const isLast = idx === visibleColumns.length - 1;
                      return (
                        <col
                          key={column.key}
                          data-col-key={column.key}
                          style={
                            isLast
                              ? undefined
                              : column.width
                                ? {
                                    width:
                                      typeof column.width === "number"
                                        ? `${column.width}px`
                                        : column.width,
                                  }
                                : undefined
                          }
                        />
                      );
                    })}
                  </colgroup>
                  <thead {...slot("table-header")} ref={theadRef} className={getTableHeaderClasses()}>
                    <tr>
                      {visibleColumns.map((column) => (
                        <th
                          key={column.key}
                          {...slot("table-header-cell")}
                          className={cn(
                            getTableHeaderCellClasses(),
                            getColumnAlignClasses(column.align ?? "center"),
                            column.hideOnMobile && "hidden md:table-cell",
                          )}
                          style={{
                            ...(column.minWidth
                              ? { minWidth: `${column.minWidth}px` }
                              : { minWidth: 50 }),
                          }}
                        >
                          <div className="flex items-center justify-center w-full px-1 select-none">
                            <span>{column.header}</span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody ref={tbodyRef}>
                    {data.map((row, index) => (
                      <tr
                        key={getRowKey ? getRowKey(row, index) : index}
                        {...slot("table-row", { selected: false, interactive: Boolean(onRowClick), empty: false })}
                        className={getRowClasses(row, index)}
                        onClick={() => onRowClick?.(row, index)}
                        style={rowHeight ? { height: `${rowHeight}px` } : undefined}
                      >
                        {visibleColumns.map((column) => {
                          const cellContent = column.accessor
                            ? column.accessor(row)
                            : ((row as Record<string, unknown>)[column.key] as ReactNode);
                          return (
                            <td
                              key={column.key}
                              {...slot("table-cell")}
                              // 잘림 없이 가로 스크롤로 다 보여주는 게 통계 카드 의도.
                              className={cn(
                                getTableCellClassesNoTruncate(),
                                getColumnAlignClasses(column.align ?? "left"),
                                column.hideOnMobile && "hidden md:table-cell",
                              )}
                              style={
                                rowHeight
                                  ? {
                                      height: `${rowHeight}px`,
                                      maxHeight: `${rowHeight}px`,
                                    }
                                  : undefined
                              }
                            >
                              {cellContent as ReactNode}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                    {fillEmptyRows &&
                      Array.from({ length: emptyRowCount }).map((_, i) => {
                        const stripeIndex = data.length + i;
                        const fillerHeight =
                          rowHeight ?? measuredRowHeight ?? undefined;
                        return (
                          <tr
                            key={`empty-${i}`}
                            {...slot("table-row", { selected: false, interactive: false, empty: true })}
                            data-empty-row
                            aria-hidden="true"
                            className={getStripedRowClasses(stripeIndex)}
                            style={
                              fillerHeight
                                ? { height: `${fillerHeight}px` }
                                : undefined
                            }
                          >
                            {visibleColumns.map((column) => (
                              <td
                                key={column.key}
                                {...slot("table-cell")}
                                className={cn(
                                  getTableCellClassesNoTruncate(),
                                  column.hideOnMobile && "hidden md:table-cell",
                                )}
                                style={
                                  fillerHeight
                                    ? { height: `${fillerHeight}px` }
                                    : undefined
                                }
                              />
                            ))}
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
          {footerSlot}
        </div>
      </div>
    );
  },
) as <T>(
  props: MiniTableProps<T> & { ref?: React.ForwardedRef<HTMLDivElement> },
) => React.ReactElement;

(MiniTable as unknown as { displayName: string }).displayName = "MiniTable";
