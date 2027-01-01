import { useState, type ComponentType } from "react";
import { createRoot } from "react-dom/client";

import { LocaleProvider, ko } from "@/components/locale-provider";
import { SearchBoxFloatingSelect } from "@/components/search-box/SearchBoxFloatingSelect";
import { SearchBoxMultiSelect } from "@/components/search-box/SearchBoxMultiSelect";
import { MultiSelect } from "@/components/select";
import { AccordionTable, Table, type TableColumn, type TableProps } from "@/components/table";
import "@/styles/index.css";

interface Row {
  id: string;
  name: string;
  size: number;
}

const DATA: Row[] = [
  { id: "b", name: "나", size: 2 },
  { id: "a", name: "가", size: 3 },
  { id: "c", name: "다", size: 1 },
];

const COLUMNS: TableColumn<Row>[] = [
  { key: "id", header: "번호", width: 120, excludeFromPreset: true },
  { key: "name", header: "이름", width: 160, sortable: true },
  { key: "size", header: "크기", width: 160, accessor: (row) => `${row.size}개`, sortValue: (row) => row.size, sortable: true },
];

const OPTIONS = [
  { value: 1, label: "하나" },
  { value: 2, label: "둘" },
  { value: 3, label: "셋" },
];

const nothing = () => {};
const PagedAccordionTable = (props: TableProps<unknown>) => (
  <AccordionTable {...props} currentPage={1} totalPages={1} onPageChange={nothing} />
);

function TableCase({ name, component: Component }: { name: string; component: ComponentType<TableProps<unknown>> }) {
  const [order, setOrder] = useState(COLUMNS.map((column) => column.key));
  const [widths, setWidths] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<unknown[]>([{ ...DATA[1] }]);
  const [calls, setCalls] = useState<string[]>([]);
  return (
    <section aria-label={name} style={{ width: 760 }}>
      <Component
        data={DATA}
        columns={COLUMNS as TableColumn<unknown>[]}
        fillEmptyRows={false}
        rowHeight={40}
        maxHeight={400}
        enableSorting
        enableRowSelection
        enableSelectAll
        selectedRows={selected}
        rowCompare={(a, b) => (a as Row).id === (b as Row).id}
        onRowSelect={(row, checked) => {
          const { id } = row as Row;
          setCalls((prev) => [...prev, `${id}:${checked}`]);
          setSelected((prev) => (checked ? [...prev, row] : prev.filter((item) => (item as Row).id !== id)));
        }}
        columnState={{
          columnOrder: order,
          hiddenColumns: [],
          columnWidths: widths,
          onColumnOrderChange: setOrder,
          onColumnWidthsChange: setWidths,
        }}
      />
      <output data-order="">{order.join(",")}</output>
      <output data-widths="">{JSON.stringify(widths)}</output>
      <output data-calls="">{calls.join(",")}</output>
    </section>
  );
}

function SearchCase({ name, component: Component, initial }: { name: string; component: typeof SearchBoxFloatingSelect; initial: string }) {
  const [value, setValue] = useState(initial);
  return (
    <section aria-label={name} style={{ width: 240, margin: 24 }}>
      <Component label="상태" options={OPTIONS} value={value} onChange={setValue} size="small" />
      <output>{value}</output>
    </section>
  );
}

/** 이름이 같은 구역에 놓인 MultiSelect. 폭이 내용을 따르는 자리, 나눠 갖는 자리, 정해진 자리를 견준다. */
const SHORT = ["가", "나나", "iii", "한 줄", "Wide", "אב ab"].map((label) => ({ value: label, label }));
const LONG = ["아주 긴 이름을 가진 첫째", "아주 긴 이름을 가진 둘째"].map((label) => ({ value: label, label }));
const FRUITS = ["Apple", "Banana", "Cherry"].map((label) => ({ value: label, label }));
const MIXED = [{ value: "a", label: "שלום abc עולם 이어지는 이름" }];
function CollapseCase() {
  const [width, setWidth] = useState(120);
  const neighbor = <div data-neighbor="" style={{ flex: 1, minWidth: 0 }}>옆 칸의 글이 조금 길게 이어진다</div>;
  const long = { options: LONG, value: LONG.map(({ value }) => value), onValueChange: () => {} };
  const fruits = { options: FRUITS, value: FRUITS.map(({ value }) => value), onValueChange: () => {} };
  return (
    <section aria-label="고른 글 줄이기" style={{ width: 800 }}>
      {SHORT.map(({ value }) => <div key={value} style={{ display: "flex" }}><div><MultiSelect aria-label={`짧은 ${value}`} options={SHORT} value={[value]} onValueChange={() => {}} /></div></div>)}
      <div style={{ display: "flex" }}><div><MultiSelect aria-label="넉넉한 줄" {...long} /></div></div>
      <div style={{ display: "flex", width: 300 }}>
        <div data-half="" style={{ flex: 1 }}><MultiSelect aria-label="나눠 가진 줄" {...long} /></div>
        <div data-half="" style={{ flex: 1 }}><MultiSelect aria-label="나눠 가진 짧은 줄" options={SHORT} value={["가"]} onValueChange={() => {}} /></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", width: 360 }}><MultiSelect aria-label="그리드" {...long} />{neighbor}</div>
      <div style={{ display: "flex", width: 360 }}><div><MultiSelect aria-label="줄" {...long} /></div>{neighbor}</div>
      <table style={{ width: 360 }}><tbody><tr><td><MultiSelect aria-label="표" {...long} /></td><td style={{ width: "100%" }}>{neighbor}</td></tr></tbody></table>
      <div style={{ display: "flex", width: 200 }}>
        <div data-short-half="" style={{ flex: 1 }}><MultiSelect aria-label="좁게 나눠 가진 짧은 줄" options={SHORT} value={["가"]} onValueChange={() => {}} /></div>
        <div data-short-half="" style={{ flex: 1 }} />
      </div>
      <div style={{ display: "flex", width: 600 }}><div style={{ flex: "1 1 auto" }}><MultiSelect aria-label="늘어나는 줄" {...long} /></div><div style={{ flex: "1 1 auto" }}>옆 칸</div></div>
      <div style={{ display: "grid", gridTemplateColumns: "auto auto", width: 600 }}><div><MultiSelect aria-label="늘어나는 그리드" {...long} /></div><div>옆 칸</div></div>
      <table style={{ width: 800 }}><tbody><tr><td><MultiSelect aria-label="늘어나는 표" {...long} /></td><td>옆 칸</td></tr></tbody></table>
      <div style={{ display: "flex", gap: 8, width: 720 }}>{["첫째", "둘째", "셋째"].map((name) => <div key={name} style={{ flexGrow: 1 }}><MultiSelect aria-label={`함께 늘어나는 ${name}`} {...long} /></div>)}</div>
      <div data-pair="줄" style={{ display: "flex", width: 560 }}><div style={{ flex: "1 1 auto" }}><MultiSelect aria-label="나란한 긴 줄" {...long} /></div><div style={{ flex: "1 1 auto" }}><MultiSelect aria-label="나란한 덜 긴 줄" {...fruits} /></div></div>
      <table data-pair="표" style={{ width: 560 }}><tbody><tr><td><MultiSelect aria-label="나란한 긴 표" {...long} /></td><td><MultiSelect aria-label="나란한 덜 긴 표" {...fruits} /></td><td>옆 칸</td></tr></tbody></table>
      <div data-growing="" style={{ display: "flex", width: width === 120 ? 300 : 790 }}><div style={{ flexGrow: 1 }}><MultiSelect aria-label="폭이 바뀌는 줄" {...long} /></div><div style={{ flexGrow: 1 }}>옆 칸</div></div>
      <div style={{ width: 600 }}><MultiSelect aria-label="방향이 섞인 줄" options={MIXED} value={["a"]} onValueChange={() => {}} /></div>
      <div style={{ display: "flex", width: 100 }}>
        <div><MultiSelect aria-label="빠듯한 줄" {...long} /></div>
        <div style={{ width: 400 }} />
      </div>
      <div style={{ width }}><MultiSelect aria-label="정한 폭" {...long} /></div>
      <div style={{ width: 120 }}><MultiSelect aria-label="줄이지 않는 줄" disableAutoCollapse {...long} /></div>
      <button type="button" onClick={() => setWidth(width === 120 ? 600 : 120)}>폭 바꾸기</button>
    </section>
  );
}

/** 같은 값을 고른 MultiSelect가 남는 폭을 나눠 갖는 자리. 바깥 폭은 테스트가 바꾼다. */
function SharedRowCase() {
  const same = (name: string) => <MultiSelect aria-label={name} options={FRUITS} value={FRUITS.map(({ value }) => value)} onValueChange={() => {}} />;
  return (
    <section aria-label="나란히 줄이기">
      <div data-row="줄" style={{ display: "flex" }}>{["줄 1", "줄 2"].map((name) => <div key={name} style={{ flexGrow: 1 }}>{same(name)}</div>)}</div>
      <table data-row="표"><tbody><tr>{["표 1", "표 2"].map((name) => <td key={name}>{same(name)}</td>)}</tr></tbody></table>
      <div data-row="그리드" style={{ display: "grid", gridTemplateColumns: "auto auto auto" }}>{["그리드 1", "그리드 2", "그리드 3"].map((name) => <div key={name}>{same(name)}</div>)}</div>
    </section>
  );
}

createRoot(document.getElementById("root")!).render(
  <LocaleProvider messages={ko}>
    <TableCase name="Table" component={Table} />
    <TableCase name="AccordionTable" component={PagedAccordionTable} />
    <SearchCase name="하나 고르기" component={SearchBoxFloatingSelect} initial="" />
    <SearchCase name="여러 개 고르기" component={SearchBoxMultiSelect} initial="3" />
    <CollapseCase />
    <SharedRowCase />
  </LocaleProvider>,
);
