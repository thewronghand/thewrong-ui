import { PageTitle } from "@thewrong/ui/page-title";
import { MiniTable, type TableColumn } from "@thewrong/ui/table";
import { TablePageLayout } from "@thewrong/ui/table-page-layout";

interface Stock {
  name: string;
  left: number;
}
const STOCKS: Stock[] = [{ name: "가방", left: 12 }, { name: "머그컵", left: 3 }];
const COLUMNS: TableColumn<Stock>[] = [
  { key: "name", header: "상품", accessor: (row) => row.name },
  { key: "left", header: "남은 수", accessor: (row) => row.left },
];

/** 제목과 표가 있는 화면 */
export default function Example() {
  return (
    <TablePageLayout>
      <PageTitle title="재고 관리" />
      <MiniTable data={STOCKS} columns={COLUMNS} />
    </TablePageLayout>
  );
}
