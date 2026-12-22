import { SearchBox } from "@thewrong/ui/search-box";
import { useState } from "react";

/** 조건으로 찾기 */
export default function Example() {
  const [values, setValues] = useState({});
  return (
    <SearchBox
      values={values}
      onSearch={setValues}
      fields={[{ type: "text", key: "name", label: "상품", placeholder: "상품 이름" }]}
    />
  );
}
