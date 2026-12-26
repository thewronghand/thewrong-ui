import { useState, type ComponentType } from "react";
import { createRoot } from "react-dom/client";

import { LocaleProvider, ko } from "@/components/locale-provider";
import { SearchBoxFloatingSelect } from "@/components/search-box/SearchBoxFloatingSelect";
import { SearchBoxMultiSelect } from "@/components/search-box/SearchBoxMultiSelect";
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

createRoot(document.getElementById("root")!).render(
  <LocaleProvider messages={ko}>
    <TableCase name="Table" component={Table} />
    <TableCase name="AccordionTable" component={PagedAccordionTable} />
    <SearchCase name="하나 고르기" component={SearchBoxFloatingSelect} initial="" />
    <SearchCase name="여러 개 고르기" component={SearchBoxMultiSelect} initial="3" />
  </LocaleProvider>,
);
