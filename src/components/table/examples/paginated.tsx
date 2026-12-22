import { PaginatedTable, type TableColumn } from "@thewrong/ui/table";
import { useState } from "react";

interface Order {
  id: number;
  name: string;
  price: number;
}
const ORDERS: Order[] = Array.from({ length: 23 }, (_, index) => ({ id: 1200 + index, name: ["가방", "머그컵", "노트"][index % 3]!, price: 12000 + index * 700 }));
const PAGE_SIZE = 5;
const COLUMNS: TableColumn<Order>[] = [
  { key: "id", header: "번호", accessor: (row) => row.id },
  { key: "name", header: "상품", accessor: (row) => row.name, sortable: true },
  { key: "price", header: "금액", accessor: (row) => `${row.price.toLocaleString()}원`, sortValue: (row) => row.price, sortable: true, align: "right" },
];

/**
 * 목록 화면
 *
 * 한 번에 한 페이지만 넘긴다. 정렬은 넘긴 데이터 안에서만 한다.
 */
export default function Example() {
  const [page, setPage] = useState(1);
  return (
    <PaginatedTable
      data={ORDERS.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)}
      columns={COLUMNS}
      currentPage={page}
      totalPages={Math.ceil(ORDERS.length / PAGE_SIZE)}
      totalElements={ORDERS.length}
      onPageChange={setPage}
      enableSorting
      enablePageJump={false}
      height={330}
    />
  );
}
