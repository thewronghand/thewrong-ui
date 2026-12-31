import { AccordionTable, ColumnPresetSelector, ColumnSettingsTable, InfiniteTable, MergedTable, MiniTable, PaginatedMiniTable, PaginatedTable, Pagination, Table, type TableColumn } from "@thewrong/ui/table";
import type { ComponentProps } from "react";

import { OFF_ON, ON_OFF, sheet, type Sheet } from "./define";
import { idle, REASON } from "./parts";

interface Stock {
  name: string;
  left: number;
}
const ROWS: Stock[] = [{ name: "Bag", left: 12 }, { name: "Mug", left: 3 }];
const COLUMNS: TableColumn<Stock>[] = [
  { key: "name", header: "Product", accessor: (row) => row.name, sortValue: (row) => row.name, sortable: true, width: 90, headerFilter: "Filter" },
  { key: "left", header: "In stock", accessor: (row) => row.left, align: "right", width: 100 },
];
const VARIANTS = ["default", "bordered", "striped"] as const;
const SIZES = ["medium", "small", "large"] as const;
const ERROR = { errorMessage: "Could not load.", onRetry: idle };
const base = { data: ROWS, columns: COLUMNS };
/** 표가 정해진 높이를 채우는 자리. */
const inBox = { height: 190, display: "grid", gridTemplateColumns: "minmax(0, 1fr)" };

/** 줄의 상태. 고를 수 있는 표에서만 고름이 있다. */
const PLAIN_ROWS = { filled: {}, empty: { data: [] }, error: { ...ERROR, data: [] } };
const PICKED_ROWS = { ...PLAIN_ROWS, selectable: { enableRowSelection: true, enableSelectAll: true, selectedRows: [] }, "one selected": { enableRowSelection: true, enableSelectAll: true, selectedRows: ROWS.slice(0, 1) }, "all selected": { enableRowSelection: true, enableSelectAll: true, selectedRows: ROWS } };

const TABLE_SKIPS = {
  serverSideSorting: "누가 정렬할지만 정한다",
  sortCycle: "머리글을 누를 때의 차례만 정한다",
  stickyHeader: "스크롤할 때만 머리글이 남는다",
};
/** 로딩은 줄이 어떻든 표를 통째로 가려, 곱하면 같은 칸만 되풀이된다. */
const LOADING = { loading: OFF_ON };
/** 큰 표들이 함께 받는 모양. */
const TABLE_ALONE = {
  size: SIZES,
  ...LOADING,
  "~click": { still: {}, "clickable rows": { onRowClick: idle } },
  "~sort": { none: {}, sortable: { enableSorting: true }, ascending: { enableSorting: true, sort: { key: "name", direction: "asc" } }, descending: { enableSorting: true, sort: { key: "name", direction: "desc" } } },
} as const;
const PAGES = { currentPage: 2, totalPages: 9, onPageChange: idle, totalElements: 47 };
const PAGE_SKIPS = { enableKeyboardPagination: REASON.behavior, hasPreviousPage: "Pagination의 장에서 본다", hasNextPage: "Pagination의 장에서 본다" };
const VIRTUALIZED = "보이는 줄만 그릴 뿐 모양은 같다";
const PRESET = { columns: COLUMNS, columnOrder: ["name", "left"], hiddenColumns: ["left"], columnWidths: {} };

export const tables: Sheet[] = [
  sheet<ComponentProps<typeof Table<Stock>>>({
    name: "Table",
    isTopAligned: true,
    states: { "~rows": PICKED_ROWS, isFetching: OFF_ON },
    looks: { variant: VARIANTS },
    alone: {
      ...TABLE_ALONE,
      fillEmptyRows: ON_OFF,
      showHeaderFilters: OFF_ON,
      "~groups": { none: {}, groups: { columnGroups: [{ key: "stock", header: "Stock", columnKeys: ["name", "left"], collapsible: true }] }, footer: { footerSlot: "Total 15" } },
    },
    skipped: { ...TABLE_SKIPS, virtualized: VIRTUALIZED },
    width: 270,
    draw: (props) => <div style={inBox}><Table<Stock> {...base} {...props} /></div>,
  }),
  sheet<ComponentProps<typeof MiniTable<Stock>>>({
    name: "MiniTable",
    isTopAligned: true,
    states: { "~rows": PLAIN_ROWS, isFetching: OFF_ON },
    looks: { variant: VARIANTS },
    alone: { size: SIZES, ...LOADING, fillEmptyRows: ON_OFF, "~click": TABLE_ALONE["~click"], "~footer": { none: {}, footer: { footerSlot: "Total 15" } } },
    width: 270,
    draw: (props) => <MiniTable<Stock> {...base} {...props} />,
  }),
  sheet<ComponentProps<typeof PaginatedTable<Stock>>>({
    name: "PaginatedTable",
    isTopAligned: true,
    states: { "~rows": PICKED_ROWS, isFetching: OFF_ON },
    alone: { ...TABLE_ALONE, variant: VARIANTS, showTotalCount: ON_OFF, enablePageJump: ON_OFF, fillEmptyRows: ON_OFF, showHeaderFilters: OFF_ON },
    skipped: { ...TABLE_SKIPS, ...PAGE_SKIPS, virtualized: VIRTUALIZED },
    width: 480,
    draw: (props) => <div style={{ ...inBox, height: 230 }}><PaginatedTable<Stock> {...base} {...PAGES} {...props} /></div>,
  }),
  sheet<ComponentProps<typeof PaginatedMiniTable<Stock>>>({
    name: "PaginatedMiniTable",
    isTopAligned: true,
    states: { "~rows": PLAIN_ROWS, isFetching: OFF_ON },
    alone: { variant: VARIANTS, size: SIZES, ...LOADING, showTotalCount: OFF_ON, enablePageJump: OFF_ON, fillEmptyRows: ON_OFF },
    skipped: PAGE_SKIPS,
    width: 380,
    draw: (props) => <PaginatedMiniTable<Stock> {...base} {...PAGES} {...props} />,
  }),
  sheet<ComponentProps<typeof InfiniteTable<Stock>>>({
    name: "InfiniteTable",
    isTopAligned: true,
    states: { "~rows": PICKED_ROWS, isFetching: OFF_ON },
    alone: { ...TABLE_ALONE, variant: VARIANTS, isFetchingNextPage: OFF_ON, "~more": { plain: {}, "load more failed": ERROR }, fillEmptyRows: ON_OFF, showHeaderFilters: OFF_ON },
    skipped: { ...TABLE_SKIPS, hasNextPage: "더 부를지만 정한다", virtualized: VIRTUALIZED },
    width: 270,
    draw: (props) => <InfiniteTable<Stock> {...base} height={190} hasNextPage={Boolean(props.isFetchingNextPage ?? props.errorMessage)} isFetchingNextPage={false} onLoadMore={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof MergedTable<Stock>>>({
    name: "MergedTable",
    isTopAligned: true,
    states: { "~rows": PICKED_ROWS, isFetching: OFF_ON },
    alone: { variant: VARIANTS, size: SIZES, ...LOADING, "~click": TABLE_ALONE["~click"] },
    skipped: { stickyHeader: TABLE_SKIPS.stickyHeader },
    width: 270,
    draw: (props) => <MergedTable<Stock> {...base} mergeColumns={["name"]} groupKey={(row) => row.name} {...props} data={props.data?.flatMap((row) => [row, row]) ?? [ROWS[0], ...ROWS].filter((row) => row !== undefined)} />,
  }),
  sheet<ComponentProps<typeof AccordionTable<Stock>>>({
    name: "AccordionTable",
    isTopAligned: true,
    states: { "~rows": PICKED_ROWS, "~expanded": { closed: {}, expanded: { expandable: { renderRow: (row) => `${row.left} left on the shelf`, expandedIds: new Set(["Bag"]), onToggle: idle, getRowId: (row) => row.name } } } },
    alone: { ...TABLE_ALONE, variant: VARIANTS, showTotalCount: ON_OFF, enablePageJump: ON_OFF, fillEmptyRows: ON_OFF },
    skipped: { ...TABLE_SKIPS, ...PAGE_SKIPS, isFetching: "타입만 받고 그리지 않는다. 바깥 요소까지 넘어가 React가 경고한다" },
    width: 480,
    draw: (props) => (
      <div style={{ ...inBox, height: 230 }}>
        <AccordionTable<Stock> {...({ ...base, ...PAGES, expandable: { renderRow: () => null, expandedIds: new Set(), onToggle: idle, getRowId: (row: Stock) => row.name }, ...props } as ComponentProps<typeof AccordionTable<Stock>>)} />
      </div>
    ),
  }),
  sheet<ComponentProps<typeof Pagination>>({
    name: "Pagination",
    looks: { "~page": { middle: {}, first: { currentPage: 1, hasPreviousPage: false, hasNextPage: true }, last: { currentPage: 9, hasPreviousPage: true, hasNextPage: false }, only: { currentPage: 1, totalPages: 1 } } },
    width: 380,
    draw: (props) => <Pagination currentPage={5} totalPages={9} onPageChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof ColumnPresetSelector<Stock>>>({
    name: "ColumnPresetSelector",
    looks: { isDirty: OFF_ON, activePreset: [1, 2, 3] },
    opens: { by: "click", axes: [] },
    draw: ({ isDirty = false, activePreset = 1 }) => (
      <ColumnPresetSelector<Stock> {...PRESET} isDirty={isDirty} activePreset={activePreset} hasPreset={(number) => number < 3} onApplyPreset={idle} onSaveActivePreset={() => true} onResetActivePreset={idle} onColumnOrderChange={idle} onHiddenColumnsChange={idle} onSetColumnWidth={idle} />
    ),
  }),
  sheet<ComponentProps<typeof ColumnSettingsTable<Stock>>>({
    name: "ColumnSettingsTable",
    isTopAligned: true,
    width: 460,
    draw: () => <ColumnSettingsTable<Stock> {...PRESET} num="1" onOrderChange={idle} onHiddenChange={idle} onSetColumnWidth={idle} onSave={idle} onReset={idle} />,
  }),
];
