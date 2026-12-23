import { PaginatedTable, type TableColumn } from "@thewrong/ui/table";
import { useState } from "react";

interface Order {
  id: number;
  name: string;
  price: number;
}
const ORDERS: Order[] = Array.from({ length: 23 }, (_, index) => ({ id: 1200 + index, name: ["Bags", "Mugs", "Notebooks"][index % 3]!, price: 12 + index * 0.7 }));
const PAGE_SIZE = 5;
const COLUMNS: TableColumn<Order>[] = [
  { key: "id", header: "No.", accessor: (row) => row.id },
  { key: "name", header: "Products", accessor: (row) => row.name, sortable: true },
  { key: "price", header: "Amount", accessor: (row) => `$${row.price.toFixed(2)}`, sortValue: (row) => row.price, sortable: true, align: "right" },
];

/**
 * List screen
 *
 * Pass one page at a time. Sorting only covers the rows you pass.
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
