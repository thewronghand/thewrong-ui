import type { Meta, StoryObj } from "@storybook/react";
import { expect, fireEvent, waitFor, within } from "storybook/test";
import { useLayoutEffect, useMemo, useState } from "react";
import { Table } from "./table";
import { AccordionTable } from "./accordion-table";
import { PaginatedTable } from "./paginated-table";
import { MiniTable } from "./mini-table";
import { InfiniteTable } from "./infinite-table";
import { MergedTable } from "./merged-table";
import { TableCheckbox } from "@/components/table-checkbox";
import { Button } from "@/components/button";
import { Input } from "@/components/input";
import { Modal } from "@/components/modal";
import { Drawer } from "@/components/drawer";
import type { TableColumn } from "./types";
import BasicExample from "./examples/basic";
import FiltersExample from "./examples/filters";
import InfiniteExample from "./examples/infinite";
import MergedExample from "./examples/merged";
import PaginatedExample from "./examples/paginated";

/**
 * Table — 정렬·리사이즈·행 선택·sticky 헤더·컬럼 프리셋을 갖춘 데이터 테이블.
 *
 * 핵심 가족:
 * - `Table` — 페이지네이션 없이 한 번에 그린다. 정렬/리사이즈/선택/sticky 지원.
 * - `PaginatedTable` — Table 코어에 페이지네이션 footer를 더한 변형. 페이지·페이지사이즈·페이지점프 내장.
 * - `InfiniteTable` — 끝까지 내리면 다음 행을 불러오는 변형.
 * - `MergedTable` — 이어진 행의 같은 값을 세로로 합치는 변형.
 * - `MiniTable` / `AccordionTable` — 모달 안 단순 표 / 펼침 행 변형.
 *
 * 컬럼은 `{ key, header, accessor }` 평면 배열. 선택·정렬·리사이즈는 prop으로 켠다.
 */
interface Tenant {
  id: string;
  name: string;
  bizNo: string;
  status: "활성" | "중지";
  usageRate: number;
}

const SAMPLE: Tenant[] = Array.from({ length: 87 }, (_, i) => ({
  id: String(i + 1),
  name: `테넌트 ${String.fromCharCode(65 + (i % 26))}-${i + 1}`,
  bizNo: `${(123 + i) % 1000}-${(45 + i) % 100}-${(67890 + i) % 100000}`,
  status: i % 5 === 0 ? "중지" : "활성",
  usageRate: (i * 7) % 100,
}));

const COLUMNS: TableColumn<Tenant>[] = [
  { key: "id", header: "ID", accessor: (r) => r.id },
  { key: "name", header: "테넌트명", accessor: (r) => r.name },
  { key: "bizNo", header: "사업자번호", accessor: (r) => r.bizNo },
  { key: "status", header: "상태", accessor: (r) => r.status },
  { key: "rate", header: "사용률", accessor: (r) => `${r.usageRate}%`, sortable: true },
];

const meta = {
  title: "Components/Table",
  component: Table,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "정렬·리사이즈·행 선택·sticky·컬럼 프리셋을 갖춘 데이터 테이블. PaginatedTable은 footer를 더한 변형, MiniTable/AccordionTable은 경량 변형.",
      },
    },
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Table>;

export default meta;
// Table props는 제네릭 T라 StoryObj<typeof meta>가 args를 좁히기 어렵다. 모두 render로.
type Story = StoryObj;

const story = (text: string) => ({ docs: { description: { story: text } } });

export const 페이지네이티드: Story = {
  parameters: story(
    "PaginatedTable — 주력. 페이지/페이지사이즈/페이지점프 footer 내장. data는 현재 페이지 슬라이스만 넘기고, currentPage·totalPages·onPageChange로 제어한다.",
  ),
  render: () => {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const slice = useMemo(
      () => SAMPLE.slice((page - 1) * pageSize, (page - 1) * pageSize + pageSize),
      [page, pageSize],
    );
    const totalPages = Math.ceil(SAMPLE.length / pageSize);
    return (
      <PaginatedTable
        data={slice}
        columns={COLUMNS}
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
        pageSize={pageSize}
        totalElements={SAMPLE.length}
        onPageSizeChange={(n) => {
          setPageSize(n);
          setPage(1);
        }}
      />
    );
  },
};

export const 기본_정렬: Story = {
  parameters: story("Table — 페이지네이션 없이 한 번에. `sortable` 컬럼(사용률) 헤더 클릭으로 정렬."),
  render: () => {
    const data = useMemo(() => SAMPLE.slice(0, 12), []);
    return <Table data={data} columns={COLUMNS} totalElements={data.length} />;
  },
};

export const 행_선택: Story = {
  parameters: story("enableRowSelection + enableSelectAll. 체크박스 선택, 헤더 체크박스로 전체 선택. selectedRows를 외부 state로 제어."),
  render: () => {
    const data = useMemo(() => SAMPLE.slice(0, 10), []);
    const [selected, setSelected] = useState<Tenant[]>([]);
    return (
      <div className="flex flex-col gap-2">
        <span className="text-sm text-fg-subtle">{selected.length}건 선택됨</span>
        <Table
          data={data}
          columns={COLUMNS}
          enableRowSelection
          enableSelectAll
          selectedRows={selected}
          onRowSelect={(row, next) =>
            setSelected((prev) =>
              next ? [...prev.filter((r) => r.id !== row.id), row] : prev.filter((r) => r.id !== row.id),
            )
          }
          rowCompare={(a, b) => a.id === b.id}
          getRowId={(row) => row.id}
          totalElements={data.length}
        />
      </div>
    );
  },
};

export const 미니: Story = {
  parameters: story("MiniTable — 모달 안 등 좁은 영역의 단순 표. 정렬/리사이즈 없이 가볍게."),
  render: () => {
    const data = useMemo(() => SAMPLE.slice(0, 5), []);
    return (
      <div className="max-w-sm">
        <MiniTable
          data={data}
          columns={[
            { key: "name", header: "테넌트명", accessor: (r: Tenant) => r.name },
            { key: "status", header: "상태", accessor: (r: Tenant) => r.status },
          ]}
        />
      </div>
    );
  },
};

export const 체크박스_단독: Story = {
  parameters: story("TableCheckbox — 테이블 전용 체크박스. checked / indeterminate / disabled. 드래그 선택 시 pointerEventsNone로 부모가 클릭을 가로챈다."),
  render: () => {
    const [a, setA] = useState(true);
    const [b, setB] = useState(false);
    return (
      <div className="flex items-center gap-4">
        <TableCheckbox checked={a} onCheckedChange={setA} ariaLabel="a" />
        <TableCheckbox checked={b} onCheckedChange={setB} ariaLabel="b" />
        <TableCheckbox checked={false} indeterminate ariaLabel="부분선택" />
        <TableCheckbox checked={true} disabled ariaLabel="비활성 선택" />
        <TableCheckbox checked={false} disabled ariaLabel="비활성" />
      </div>
    );
  },
};

export const AccessibleSorting: Story = {
  render: () => {
    const data = SAMPLE.slice(0, 4);
    const columns: TableColumn<Tenant>[] = [
      { key: "name", header: "이름", accessor: (row) => row.name, sortable: true },
      { key: "rate", header: "사용률", accessor: (row) => row.usageRate, sortable: true },
      { key: "status", header: "상태", accessor: (row) => row.status },
    ];
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <section aria-label="세 단계 정렬"><h2>세 단계 정렬</h2><Table data={data} columns={columns} enableSorting fillEmptyRows={false} /></section>
        <section aria-label="두 단계 정렬"><h2>두 단계 정렬</h2><Table data={data} columns={columns} enableSorting sortCycle="toggle" fillEmptyRows={false} /></section>
        <section aria-label="그룹 정렬"><h2>그룹 정렬</h2><Table data={data} columns={columns} enableSorting columnGroups={[{ key: "details", header: "상세", columnKeys: ["rate", "status"] }]} fillEmptyRows={false} /></section>
        <section aria-label="아코디언 정렬"><h2>아코디언 정렬</h2><AccordionTable data={data} columns={columns} enableSorting currentPage={1} totalPages={1} onPageChange={() => {}} fillEmptyRows={false} /></section>
      </div>
    );
  },
};

export const DragSorting: Story = {
  render: () => {
    const columns: TableColumn<Tenant>[] = [
      { key: "name", header: "이름", accessor: (row) => row.name, sortable: true, width: 300 },
      { key: "rate", header: "사용률", accessor: (row) => row.usageRate, sortable: true, width: 300 },
      { key: "status", header: "상태", accessor: (row) => row.status, width: 300 },
    ];
    const [order, setOrder] = useState(["name", "rate", "status"]);
    const [widths, setWidths] = useState<Record<string, number>>({});
    return (
      <Table
        data={SAMPLE.slice(0, 4)}
        columns={columns}
        enableSorting
        fillEmptyRows={false}
        columnState={{
          columnOrder: order,
          hiddenColumns: [],
          columnWidths: widths,
          onColumnOrderChange: setOrder,
          onColumnWidthsChange: setWidths,
        }}
      />
    );
  },
};

export const StickyColumns: Story = {
  name: "여러 컬럼 고정",
  parameters: story("`sticky`인 컬럼은 가로로 스크롤해도 왼쪽에 차례로 붙어 겹치지 않는다. 너비를 바꾸거나 순서를 옮겨도 따라간다."),
  render: () => {
    const columns: TableColumn<Tenant>[] = [
      { key: "id", header: "ID", accessor: (row) => row.id, width: 70, sticky: true },
      { key: "name", header: "이름", accessor: (row) => row.name, width: 130, sticky: true },
      { key: "bizNo", header: "사업자번호", accessor: (row) => row.bizNo, width: 300 },
      { key: "status", header: "상태", accessor: (row) => row.status, width: 300 },
      { key: "rate", header: "사용률", accessor: (row) => `${row.usageRate}%`, width: 300 },
    ];
    const data = SAMPLE.slice(0, 4);
    const [order, setOrder] = useState(columns.map((column) => column.key));
    const [widths, setWidths] = useState<Record<string, number>>({});
    const columnState = {
      columnOrder: order,
      hiddenColumns: [],
      columnWidths: widths,
      onColumnOrderChange: setOrder,
      onColumnWidthsChange: setWidths,
    };
    return (
      <div className="grid max-w-lg grid-cols-[minmax(0,1fr)] gap-6">
        <div>
          <Button size="small" onClick={() => setWidths({ id: 120 })}>ID 너비 늘리기</Button>
        </div>
        <section aria-label="기본 표"><Table data={data} columns={columns} columnState={columnState} fillEmptyRows={false} /></section>
        <section aria-label="그룹 표"><Table data={data} columns={columns} columnGroups={[{ key: "details", header: "상세", columnKeys: ["status", "rate"] }]} fillEmptyRows={false} /></section>
        <section aria-label="펼침 표"><AccordionTable data={data} columns={columns} columnState={columnState} currentPage={1} totalPages={1} onPageChange={() => {}} fillEmptyRows={false} /></section>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const expectSideBySide = async (name: string) => {
      const table = within(canvas.getByRole("region", { name })).getByRole("table");
      const scroller = table.parentElement!;
      scroller.scrollLeft = 250;
      expect(scroller.scrollLeft).toBe(250);
      const start = scroller.getBoundingClientRect().left;
      for (const row of [table.querySelector("thead tr")!, table.querySelector("tbody tr")!]) {
        await waitFor(() => {
          const [first, second] = [...row.children].map((cell) => cell.getBoundingClientRect());
          expect(Math.abs(first.left - start)).toBeLessThan(1);
          expect(Math.abs(second.left - first.right)).toBeLessThan(1);
        });
      }
    };
    for (const name of ["기본 표", "그룹 표", "펼침 표"]) await expectSideBySide(name);
    fireEvent.click(canvas.getByRole("button", { name: "ID 너비 늘리기" }));
    await waitFor(() => {
      const cell = within(canvas.getByRole("region", { name: "기본 표" })).getByRole("columnheader", { name: "ID" });
      expect(cell.getBoundingClientRect().width).toBeGreaterThan(110);
    });
    for (const name of ["기본 표", "펼침 표"]) await expectSideBySide(name);
  },
};

export const LoadError: Story = {
  name: "조회 실패",
  parameters: story("`errorMessage`를 주면 결과가 없는 것과 조회에 실패한 것을 구분한다. `onRetry`를 주면 다시 시도 버튼이 나온다."),
  render: () => {
    const [failed, setFailed] = useState(true);
    const state = {
      data: failed ? [] : SAMPLE.slice(0, 2),
      errorMessage: failed ? "목록을 불러오지 못했어요" : undefined,
      onRetry: () => setFailed(false),
      columns: COLUMNS,
      fillEmptyRows: false,
      height: 180,
    };
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <section aria-label="기본 표"><Table {...state} /></section>
        <section aria-label="펼침 표"><AccordionTable {...state} currentPage={1} totalPages={1} onPageChange={() => {}} /></section>
        <section aria-label="미니 표"><MiniTable {...state} /></section>
        <section aria-label="합친 표"><MergedTable data={state.data} columns={COLUMNS} mergeColumns={["status"]} groupKey={(row) => row.status} errorMessage={state.errorMessage} onRetry={state.onRetry} height={180} /></section>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getAllByRole("alert")).toHaveLength(4);
    expect(canvas.queryByRole("table")).toBeNull();
    fireEvent.click(canvas.getAllByRole("button", { name: "다시 시도" })[0]);
    await waitFor(() => expect(canvas.getAllByRole("table")).toHaveLength(4));
    expect(canvas.queryByRole("alert")).toBeNull();
  },
};

export const HeaderFilters: Story = {
  name: "헤더 필터",
  parameters: story("컬럼의 `headerFilter`에 입력을 넣고 `showHeaderFilters`로 여닫는다. 결과가 없거나 다시 불러오는 중에도 입력이 남는다."),
  render: () => {
    const [open, setOpen] = useState(true);
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const columns: TableColumn<Tenant>[] = [
      { key: "id", header: "ID", accessor: (row) => row.id, width: 80, sticky: true },
      {
        key: "name", header: "이름", accessor: (row) => row.name, width: 220, sticky: true,
        headerFilter: <Input size="mini" aria-label="이름 필터" value={query} onChange={(event) => setQuery(event.target.value)} />,
      },
      { key: "bizNo", header: "사업자번호", accessor: (row) => row.bizNo, width: 300 },
      { key: "status", header: "상태", accessor: (row) => row.status, width: 300 },
    ];
    return (
      <div className="grid max-w-lg grid-cols-[minmax(0,1fr)] gap-3">
        <div className="flex gap-2">
          <Button size="small" onClick={() => setOpen((previous) => !previous)}>필터</Button>
          <Button size="small" variant="secondary" onClick={() => setLoading((previous) => !previous)}>불러오기 전환</Button>
        </div>
        <Table data={SAMPLE.slice(0, 6).filter((row) => row.name.includes(query))} columns={columns} showHeaderFilters={open} loading={loading} height={240} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "이름 필터" });
    input.focus();
    fireEvent.change(input, { target: { value: "없는 이름" } });
    const message = await canvas.findByText("데이터가 없어요");
    // 결과가 없어도 같은 입력이 남고, 가로로 스크롤해도 문구가 화면 안에 있다.
    expect(canvas.getByRole("textbox", { name: "이름 필터" })).toBe(input);
    expect(document.activeElement).toBe(input);
    const scroller = canvas.getByRole("table").parentElement!;
    const before = message.getBoundingClientRect().left;
    scroller.scrollLeft = 200;
    expect(scroller.scrollLeft).toBe(200);
    await waitFor(() => expect(Math.abs(message.getBoundingClientRect().left - before)).toBeLessThan(1));
    scroller.scrollLeft = 0;
    fireEvent.click(canvas.getByRole("button", { name: "불러오기 전환" }));
    await canvas.findByText("데이터를 불러오는 중이에요...");
    expect(canvas.getByRole("textbox", { name: "이름 필터" })).toBe(input);
    fireEvent.click(canvas.getByRole("button", { name: "불러오기 전환" }));
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.click(canvas.getByRole("button", { name: "필터" }));
    await waitFor(() => expect(canvas.queryByRole("textbox", { name: "이름 필터" })).toBeNull());
    fireEvent.click(canvas.getByRole("button", { name: "필터" }));
    await canvas.findByRole("textbox", { name: "이름 필터" });
  },
};

export const CollapsibleGroups: Story = {
  name: "컬럼 그룹 접기",
  parameters: story("그룹에 `collapsible`을 주면 첫 컬럼만 남기고 접을 수 있다. 접은 상태는 컬럼 순서와 너비에 섞이지 않는다."),
  render: () => {
    const columns: TableColumn<Tenant>[] = [
      { key: "name", header: "이름", accessor: (row) => row.name, width: 160 },
      { key: "rate", header: "사용률", accessor: (row) => `${row.usageRate}%`, width: 70 },
      { key: "bizNo", header: "사업자번호", accessor: (row) => row.bizNo, width: 180 },
      { key: "status", header: "상태", accessor: (row) => row.status, width: 120 },
    ];
    const [order, setOrder] = useState(["name", "details"]);
    return (
      <div className="max-w-xl">
        <Table data={SAMPLE.slice(0, 4)} columns={columns} fillEmptyRows={false}
          columnGroups={[{ key: "details", header: "이번 달 이용 정보", columnKeys: ["rate", "bizNo", "status"], collapsible: true }]}
          columnState={{ columnOrder: order, hiddenColumns: [], columnWidths: {}, onColumnOrderChange: setOrder, onColumnWidthsChange: () => {} }} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const collapse = canvas.getByRole("button", { name: "이번 달 이용 정보 컬럼 2개 접기" });
    expect(collapse).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(collapse);
    const expand = await canvas.findByRole("button", { name: "이번 달 이용 정보 컬럼 2개 펼치기" });
    expect(canvas.queryByRole("columnheader", { name: "사업자번호" })).toBeNull();
    // 남은 컬럼이 좁아도 그룹 제목이 셀을 넘치지 않는다.
    const cell = expand.closest("th")!;
    await waitFor(() => expect(cell.scrollWidth).toBeLessThanOrEqual(cell.clientWidth + 1));
    fireEvent.click(expand);
    await canvas.findByRole("columnheader", { name: "사업자번호" });
  },
};

export const InfiniteScroll: Story = {
  name: "무한 스크롤",
  parameters: story("끝까지 내리면 `onLoadMore`를 부르고 화면에 보이는 행만 그린다. 이어 불러오기에 실패하면 받은 행을 두고 아래에 알린다."),
  render: () => {
    const [count, setCount] = useState(30);
    const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
    const [requests, setRequests] = useState(0);
    const [resetKey, setResetKey] = useState(0);
    const load = () => {
      setRequests((previous) => previous + 1);
      setStatus("loading");
      setTimeout(() => {
        // 60행까지 받은 뒤 한 번 실패한다.
        if (count === 60 && status !== "error") return setStatus("error");
        setCount((previous) => Math.min(previous + 30, SAMPLE.length));
        setStatus("idle");
      }, 100);
    };
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
        <div className="flex items-center gap-3">
          <Button size="small" onClick={() => { setCount(30); setStatus("idle"); setResetKey((previous) => previous + 1); }}>다시 검색</Button>
          <output aria-label="요청 수">{requests}</output>
        </div>
        <InfiniteTable data={SAMPLE.slice(0, count)} columns={COLUMNS} height={260} stickyHeader totalElements={SAMPLE.length}
          hasNextPage={count < SAMPLE.length} isFetchingNextPage={status === "loading"} onLoadMore={load}
          errorMessage={status === "error" ? "더 불러오지 못했어요" : undefined} onRetry={load} scrollResetKey={resetKey} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table");
    const scroller = table.parentElement!;
    const toEnd = () => { scroller.scrollTop = scroller.scrollHeight; };
    const requests = canvas.getByLabelText("요청 수");
    await waitFor(() => expect(table.querySelectorAll("tbody tr[data-index]").length).toBeGreaterThan(5));
    expect(table).toHaveAttribute("aria-rowcount", "31");
    expect(requests).toHaveTextContent("0");
    toEnd();
    await waitFor(() => expect(table).toHaveAttribute("aria-rowcount", "61"));
    expect(table.querySelectorAll("tbody tr[data-index]").length).toBeLessThan(40);
    toEnd();
    await canvas.findByRole("alert");
    toEnd();
    // 실패한 채 끝에 머물러도 다시 요청하지 않는다.
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(requests).toHaveTextContent("2");
    fireEvent.click(canvas.getByRole("button", { name: "다시 시도" }));
    await waitFor(() => expect(table).toHaveAttribute("aria-rowcount", "88"));
    toEnd();
    await waitFor(() => expect(table.querySelector('[aria-rowindex="88"]')).not.toBeNull());
    fireEvent.click(canvas.getByRole("button", { name: "다시 검색" }));
    await waitFor(() => expect(scroller.scrollTop).toBe(0));
    await waitFor(() => expect(table.querySelector('[aria-rowindex="2"]')).not.toBeNull());
  },
};

export const MergedCells: Story = {
  name: "셀 병합",
  parameters: story("`groupKey`가 같은 행이 이어지면 `mergeColumns`의 셀을 하나로 합친다. 합친 셀에 올리면 묶음 전체를 강조한다. 체크박스를 드래그해 여러 행을 고를 수 있다."),
  render: () => {
    const rows = SAMPLE.slice(0, 7).map((row, index) => ({ ...row, team: ["영업", "영업", "영업", "운영", "운영", "영업", "개발"][index] }));
    type Row = (typeof rows)[number];
    const [selected, setSelected] = useState<Row[]>([]);
    const columns: TableColumn<Row>[] = [
      { key: "team", header: "팀", accessor: (row) => row.team, width: 100, sticky: true, align: "center" },
      { key: "name", header: "이름", accessor: (row) => row.name, width: 160, sticky: true },
      { key: "bizNo", header: "사업자번호", accessor: (row) => row.bizNo, width: 300 },
      { key: "status", header: "상태", accessor: (row) => row.status, width: 300 },
    ];
    return (
      <div className="max-w-lg">
        <MergedTable data={rows} columns={columns} mergeColumns={["team"]} groupKey={(row) => row.team} getRowId={(row) => row.id}
          enableRowSelection enableSelectAll selectionColumnAfter={2} selectedRows={selected}
          onRowSelect={(row, isSelected) => setSelected((previous) => (isSelected ? [...previous, row] : previous.filter((item) => item.id !== row.id)))} />
        <output aria-label="고른 행">{selected.map((row) => row.id).sort().join(",")}</output>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const output = canvas.getByLabelText("고른 행");
    const [table] = canvas.getAllByRole("table");
    const rows = [...table.querySelectorAll<HTMLElement>("tbody tr")];
    const merged = [...table.querySelectorAll<HTMLTableCellElement>("tbody td[rowspan]")];
    // 떨어져 있는 "영업"은 따로 합친다.
    expect(merged.map((cell) => `${cell.textContent}${cell.rowSpan}`)).toEqual(["영업3", "운영2", "영업1", "개발1"]);

    const background = (element: Element) => getComputedStyle(element).backgroundColor;
    const plain = background(rows[3]);
    fireEvent.mouseOver(merged[0]);
    await waitFor(() => expect(background(rows[2])).not.toBe(plain));
    expect(background(rows[1])).toBe(background(merged[0]));
    expect(background(rows[5])).toBe(plain);
    fireEvent.mouseOut(merged[0]);
    await waitFor(() => expect(background(rows[2])).toBe(plain));

    const checkCells = canvas.getAllByRole("checkbox", { name: "행 선택" }).map((box) => box.closest("td")!);
    fireEvent.mouseDown(checkCells[1]);
    fireEvent.mouseOver(checkCells[4]);
    fireEvent.mouseUp(window);
    await waitFor(() => expect(output).toHaveTextContent("2,3,4,5"));
    fireEvent.click(canvas.getByRole("checkbox", { name: "전체 선택" }));
    await waitFor(() => expect(output).toHaveTextContent("1,2,3,4,5,6,7"));
    fireEvent.click(canvas.getByRole("checkbox", { name: "전체 선택" }));
    await waitFor(() => expect(output).toBeEmptyDOMElement());

    const scroller = table.parentElement!;
    scroller.scrollLeft = 150;
    const start = scroller.getBoundingClientRect().left;
    await waitFor(() => {
      const [team, name] = [...rows[0].children].map((cell) => cell.getBoundingClientRect());
      expect(Math.abs(team.left - start)).toBeLessThan(1);
      expect(Math.abs(name.left - team.right)).toBeLessThan(1);
    });
    scroller.scrollLeft = 0;
  },
};

export const TableInModal: Story = {
  name: "모달 안 정렬 테이블",
  parameters: story("정렬 버튼에서 Escape와 Tab을 사용하고 Shift+Space로 컬럼을 이동한다. 같은 구성을 드로어에서도 확인할 수 있다."),
  render: () => {
    const [overlay, setOverlay] = useState<"modal" | "drawer" | null>(null);
    const [order, setOrder] = useState(["name", "rate"]);
    const columns: TableColumn<Tenant>[] = [
      { key: "name", header: "이름", accessor: (row) => row.name, sortable: true, width: 200 },
      { key: "rate", header: "사용률", accessor: (row) => row.usageRate, sortable: true, width: 200 },
    ];
    const tables = (
      <div className="grid gap-4">
        <Table data={SAMPLE.slice(0, 2)} columns={columns} enableSorting fillEmptyRows={false}
          columnState={{ columnOrder: order, hiddenColumns: [], columnWidths: {}, onColumnOrderChange: setOrder, onColumnWidthsChange: () => {} }} />
        <Table data={SAMPLE.slice(0, 2)} columns={[{ key: "name", header: "평면", accessor: (row: Tenant) => row.name, sortable: true }]}
          enableSorting fillEmptyRows={false} />
      </div>
    );
    return (
      <div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setOverlay("modal")}>모달 열기</Button>
          <Button variant="secondary" onClick={() => setOverlay("drawer")}>드로어 열기</Button>
          <output aria-label="오버레이 상태" className="text-sm text-fg-muted">{overlay ?? "닫힘"}</output>
        </div>
        <Modal open={overlay === "modal"} onClose={() => setOverlay(null)} title="표 모달" widthPx={560}>{tables}</Modal>
        <Drawer open={overlay === "drawer"} onClose={() => setOverlay(null)} title="표 드로어" widthPx={560}>{tables}</Drawer>
      </div>
    );
  },
};

export const SortingKeyPropagation: Story = {
  name: "정렬 버튼 키 전파",
  render: () => {
    const [keys, setKeys] = useState<string[]>([]);
    const [order, setOrder] = useState(["name"]);
    // play가 시작되기 전에 window 리스너를 설치한다.
    useLayoutEffect(() => {
      const record = (event: KeyboardEvent) => setKeys((previous) => [...previous, event.key]);
      window.addEventListener("keydown", record);
      return () => window.removeEventListener("keydown", record);
    }, []);
    const columns: TableColumn<Tenant>[] = [
      { key: "name", header: "이름", accessor: (row) => row.name, sortable: true },
    ];
    return (
      <div>
        <section aria-label="드래그 열"><Table data={SAMPLE.slice(0, 1)} columns={columns} enableSorting fillEmptyRows={false}
          columnState={{ columnOrder: order, hiddenColumns: [], columnWidths: {}, onColumnOrderChange: setOrder, onColumnWidthsChange: () => {} }} /></section>
        <section aria-label="일반 열"><Table data={SAMPLE.slice(0, 1)} columns={columns} enableSorting fillEmptyRows={false} /></section>
        <output aria-label="상위 키 이벤트">{keys.join(",")}</output>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const output = canvas.getByLabelText("상위 키 이벤트");
    for (const section of ["드래그 열", "일반 열"]) {
      const button = within(canvas.getByRole("region", { name: section })).getByRole("button", { name: "이름" });
      fireEvent.keyDown(button, { key: "Escape", code: "Escape" });
      fireEvent.keyDown(button, { key: "Tab", code: "Tab" });
    }
    await waitFor(() => expect(output.textContent).toBe("Escape,Tab,Escape,Tab"));
  },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
export const 예제_paginated: StoryObj = { parameters: { layout: "padded" }, render: () => <PaginatedExample /> };
export const 예제_filters: StoryObj = { parameters: { layout: "padded" }, render: () => <FiltersExample /> };
export const 예제_infinite: StoryObj = { parameters: { layout: "padded" }, render: () => <InfiniteExample /> };
export const 예제_merged: StoryObj = { parameters: { layout: "padded" }, render: () => <MergedExample /> };
