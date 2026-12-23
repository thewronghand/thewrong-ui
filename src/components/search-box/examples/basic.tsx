import { SearchBox } from "@thewrong/ui/search-box";
import { useState } from "react";

/** Search by field */
export default function Example() {
  const [values, setValues] = useState({});
  return (
    <SearchBox
      values={values}
      onSearch={setValues}
      fields={[{ type: "text", key: "name", label: "Products", placeholder: "Product name" }]}
    />
  );
}
