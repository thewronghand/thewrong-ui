import { InfiniteTable, type TableColumn } from "@thewrong/ui/table";
import { useState } from "react";

interface Order {
  id: number;
  name: string;
  price: number;
}
const PAGE_SIZE = 20;
const TOTAL = 90;
const createOrders = (start: number): Order[] =>
  Array.from({ length: Math.min(PAGE_SIZE, TOTAL - start) }, (_, index) => ({
    id: 1200 + start + index,
    name: ["Bags", "Mugs", "Notebooks"][(start + index) % 3]!,
    price: 12 + ((start + index) % 17) * 0.7,
  }));
const COLUMNS: TableColumn<Order>[] = [
  { key: "id", header: "No.", accessor: (row) => row.id },
  { key: "name", header: "Products", accessor: (row) => row.name },
  { key: "price", header: "Amount", accessor: (row) => `$${row.price.toFixed(2)}`, align: "right" },
];

/**
 * Load more on scroll
 *
 * Append each page to `data`. Only the rows on screen are drawn.
 */
export default function Example() {
  const [orders, setOrders] = useState(() => createOrders(0));
  const [isLoading, setIsLoading] = useState(false);
  const loadMore = () => {
    setIsLoading(true);
    // Replace this with your request.
    setTimeout(() => {
      setOrders((previous) => [...previous, ...createOrders(previous.length)]);
      setIsLoading(false);
    }, 600);
  };
  return (
    <InfiniteTable
      data={orders}
      columns={COLUMNS}
      hasNextPage={orders.length < TOTAL}
      isFetchingNextPage={isLoading}
      onLoadMore={loadMore}
      stickyHeader
      height={300}
    />
  );
}
