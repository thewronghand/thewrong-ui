import { PageTitle } from "@thewrong/ui/page-title";
import { MiniTable, type TableColumn } from "@thewrong/ui/table";
import { TablePageLayout } from "@thewrong/ui/table-page-layout";

interface Stock {
  name: string;
  left: number;
}
const STOCKS: Stock[] = [{ name: "Bags", left: 12 }, { name: "Mugs", left: 3 }];
const COLUMNS: TableColumn<Stock>[] = [
  { key: "name", header: "Products", accessor: (row) => row.name },
  { key: "left", header: "In stock", accessor: (row) => row.left },
];

/** Screen with a title and a table */
export default function Example() {
  return (
    <TablePageLayout>
      <PageTitle title="Inventory" />
      <MiniTable data={STOCKS} columns={COLUMNS} />
    </TablePageLayout>
  );
}
