import { Select } from "@thewrong/ui/select";
import { useState } from "react";

const SORTS = [
  { value: "new", label: "최신순" },
  { value: "price", label: "가격순" },
  { value: "review", label: "후기순" },
];

/** 하나 고르기 */
export default function Example() {
  const [sort, setSort] = useState("new");
  return <Select size="small" aria-label="정렬" options={SORTS} value={sort} onValueChange={setSort} />;
}
