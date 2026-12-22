import { MiniTable, type TableColumn } from "@thewrong/ui/table";

interface Stock {
  name: string;
  left: number;
}
const STOCKS: Stock[] = [
  { name: "가방", left: 12 },
  { name: "머그컵", left: 3 },
];
const COLUMNS: TableColumn<Stock>[] = [
  { key: "name", header: "상품", accessor: (row) => row.name },
  { key: "left", header: "남은 수", accessor: (row) => row.left, align: "right" },
];

/** 작은 표 */
export default function Example() {
  return <MiniTable data={STOCKS} columns={COLUMNS} />;
}
