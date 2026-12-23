import { Select } from "@thewrong/ui/select";
import { useState } from "react";

const SORTS = [
  { value: "new", label: "Newest" },
  { value: "price", label: "Price" },
  { value: "review", label: "Top rated" },
];

/** Pick one */
export default function Example() {
  const [sort, setSort] = useState("new");
  return <Select size="small" aria-label="Sort by" options={SORTS} value={sort} onValueChange={setSort} />;
}
