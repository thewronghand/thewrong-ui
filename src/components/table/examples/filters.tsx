import { Button } from "@thewrong/ui/button";
import { Input } from "@thewrong/ui/input";
import { Stack } from "@thewrong/ui/stack";
import { Select } from "@thewrong/ui/select";
import { Table, type TableColumn } from "@thewrong/ui/table";
import { useState } from "react";

interface Product {
  name: string;
  status: "On sale" | "Sold out";
  sales: [number, number, number];
}
const PRODUCTS: Product[] = [
  { name: "Bags", status: "On sale", sales: [120, 98, 143] },
  { name: "Mugs", status: "On sale", sales: [76, 81, 69] },
  { name: "Notebooks", status: "Sold out", sales: [210, 187, 0] },
  { name: "Pens", status: "On sale", sales: [54, 60, 71] },
];
const MONTHS = ["Jan", "Feb", "Mar"];
const STATUSES = ["All", "On sale", "Sold out"].map((value) => ({ value, label: value }));

/**
 * Column filters and collapsible groups
 *
 * Put an input in `headerFilter`. You decide how the rows are filtered.
 */
export default function Example() {
  const [showFilters, setShowFilters] = useState(true);
  const [name, setName] = useState("");
  const [status, setStatus] = useState("All");
  const columns: TableColumn<Product>[] = [
    {
      key: "name",
      header: "Products",
      accessor: (row) => row.name,
      width: 170,
      headerFilter: <Input size="mini" aria-label="Filter products" placeholder="Name" value={name} onChange={(event) => setName(event.target.value)} />,
    },
    {
      key: "status",
      header: "Status",
      accessor: (row) => row.status,
      width: 150,
      headerFilter: <Select size="mini" aria-label="Filter status" options={STATUSES} value={status} onValueChange={setStatus} />,
    },
    ...MONTHS.map((month, index): TableColumn<Product> => ({ key: month, header: month, accessor: (row) => row.sales[index], align: "right", width: 90 })),
  ];
  const rows = PRODUCTS.filter((row) => row.name.toLowerCase().includes(name.toLowerCase()) && (status === "All" || row.status === status));
  return (
    <Stack gap="small" align="start">
      <Button size="small" variant="secondary" aria-pressed={showFilters} onClick={() => setShowFilters((previous) => !previous)}>
        Filters
      </Button>
      <Table
        data={rows}
        columns={columns}
        columnGroups={[{ key: "sales", header: "Sales", columnKeys: MONTHS, collapsible: true }]}
        showHeaderFilters={showFilters}
        emptyMessage="No products match"
        fillEmptyRows={false}
        style={{ width: "100%", minHeight: 220 }}
      />
    </Stack>
  );
}
