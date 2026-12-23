import { MergedTable, type TableColumn } from "@thewrong/ui/table";
import { useState } from "react";

interface Item {
  id: number;
  order: string;
  customer: string;
  name: string;
  quantity: number;
}
const ITEMS: Item[] = [
  { id: 1, order: "#1204", customer: "Mina", name: "Mugs", quantity: 2 },
  { id: 2, order: "#1204", customer: "Mina", name: "Bags", quantity: 1 },
  { id: 3, order: "#1204", customer: "Mina", name: "Notebooks", quantity: 5 },
  { id: 4, order: "#1205", customer: "Leo", name: "Mugs", quantity: 4 },
  { id: 5, order: "#1206", customer: "Sora", name: "Bags", quantity: 1 },
  { id: 6, order: "#1206", customer: "Sora", name: "Mugs", quantity: 3 },
];
const COLUMNS: TableColumn<Item>[] = [
  { key: "order", header: "Order", accessor: (row) => row.order, width: 110 },
  { key: "customer", header: "Customer", accessor: (row) => row.customer, width: 120 },
  { key: "name", header: "Products", accessor: (row) => row.name },
  { key: "quantity", header: "Quantity", accessor: (row) => row.quantity, align: "right", width: 110 },
];

/**
 * Merge repeated cells
 *
 * Rows with the same `groupKey` share one cell. Sort the data so those rows sit together.
 */
export default function Example() {
  const [selected, setSelected] = useState<Item[]>([]);
  return (
    <MergedTable
      data={ITEMS}
      columns={COLUMNS}
      mergeColumns={["order", "customer"]}
      groupKey={(row) => row.order}
      getRowId={(row) => row.id}
      enableRowSelection
      enableSelectAll
      selectionColumnAfter={2}
      selectedRows={selected}
      onRowSelect={(row, isSelected) =>
        setSelected((previous) => (isSelected ? [...previous, row] : previous.filter((item) => item.id !== row.id)))
      }
    />
  );
}
