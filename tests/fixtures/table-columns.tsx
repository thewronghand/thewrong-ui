import type { ReactNode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";

import { ko, LocaleProvider } from "@/components/locale-provider";
import { AccordionTable, MergedTable, MiniTable, Table, type TableColumn } from "@/components/table";
import "@/styles/index.css";

interface Row {
  id: number;
  name: string;
  team: string;
  price: number;
}

const DATA: Row[] = [
  { id: 1, name: "가", team: "하나", price: 100 },
  { id: 2, name: "나", team: "하나", price: 200 },
];

/** 가운데 컬럼을 좁은 화면에서 숨긴다. 폭이 모두 달라 하나만 밀려도 드러난다. */
const COLUMNS: TableColumn<Row>[] = [
  { key: "id", header: "번호", width: 200 },
  { key: "name", header: "이름", width: 300, hideOnMobile: true },
  { key: "team", header: "팀", width: 240 },
  { key: "price", header: "가격", width: 180 },
];
const GROUPS = [
  { key: "who", header: "사람", columnKeys: ["name", "team"] },
  { key: "sale", header: "판매", columnKeys: ["price"], hideOnMobile: true },
];
/** 가운데 컬럼의 폭을 적지 않는다. */
const NO_WIDTH: TableColumn<Row>[] = COLUMNS.map(({ hideOnMobile: _, ...column }) => (column.key === "team" ? { ...column, width: undefined } : column));

const query = new URLSearchParams(location.search);
const size = (query.get("size") ?? undefined) as "small" | "medium" | "large" | undefined;
const common = { data: DATA, columns: COLUMNS, size, fillEmptyRows: false };
const nothing = () => {};
const expandable = { renderRow: (row: Row) => `${row.name}의 상세`, expandedIds: new Set([1]), onToggle: nothing, getRowId: (row: Row) => row.id };
const paged = { currentPage: 1, totalPages: 3, onPageChange: nothing };

const filled = () => ({ fillEmptyRows: true, height: 400, loading: query.has("loading") });

const SCENES: Record<string, () => ReactNode> = {
  Table: () => <Table {...common} />,
  AccordionTable: () => <AccordionTable {...common} {...paged} expandable={expandable} loading={query.has("loading")} />,
  "선택과 펼침": () => <AccordionTable {...common} {...paged} expandable={expandable} enableRowSelection enableSelectAll selectedRows={[]} onRowSelect={nothing} />,
  MiniTable: () => <MiniTable {...common} />,
  MergedTable: () => <MergedTable data={DATA} columns={COLUMNS} size={size} mergeColumns={["team"]} groupKey={(row) => row.team} />,
  그룹: () => <Table {...common} columnGroups={GROUPS} />,
  "선택 자리": () => <MergedTable data={DATA} columns={COLUMNS} mergeColumns={[]} groupKey={(row) => row.team} enableRowSelection selectionColumnAfter={2} />,
  "폭 없음": () => <Table {...common} columns={NO_WIDTH} loading={query.has("loading")} />,
  "빈 행 Table": () => <Table {...common} {...filled()} />,
  "빈 행 AccordionTable": () => <AccordionTable {...common} {...paged} {...filled()} />,
  "빈 행 MiniTable": () => <MiniTable {...common} {...filled()} />,
  "다시 불러옴": () => <AccordionTable {...common} {...paged} isFetching={query.has("fetching")} />,
};

const renderScene = () => SCENES[query.get("scene") ?? "Table"]();
const app = (
  <LocaleProvider messages={ko}>
    <div style={{ width: 400 }}>{renderScene()}</div>
  </LocaleProvider>
);
const root = document.getElementById("root")!;
if (query.has("server")) {
  // 서버가 그린 화면을 이어받는다.
  root.innerHTML = renderToString(app);
  hydrateRoot(root, app);
} else {
  const client = createRoot(root);
  client.render(app);
  // 불러오기가 끝난 표로 바꾼다.
  Object.assign(window, {
    finishLoading: () => {
      query.delete("loading");
      client.render(<LocaleProvider messages={ko}><div style={{ width: 400 }}>{renderScene()}</div></LocaleProvider>);
    },
  });
}
