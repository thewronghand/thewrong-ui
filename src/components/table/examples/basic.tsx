import { MiniTable, type TableColumn } from "@thewrong/ui/table";

interface Stock {
  name: string;
  left: number;
}
const STOCKS: Stock[] = [
  { name: "Bags", left: 12 },
  { name: "Mugs", left: 3 },
];
const COLUMNS: TableColumn<Stock>[] = [
  { key: "name", header: "Products", accessor: (row) => row.name },
  { key: "left", header: "In stock", accessor: (row) => row.left, align: "right" },
];

/** Small table */
export default function Example() {
  return <MiniTable data={STOCKS} columns={COLUMNS} />;
}
