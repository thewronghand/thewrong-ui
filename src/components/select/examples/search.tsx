import { Select } from "@thewrong/ui/select";
import { useState } from "react";

const CITIES = [
  { value: "seoul", label: "서울", description: "매장 12곳" },
  { value: "busan", label: "부산", description: "매장 5곳" },
  { value: "daegu", label: "대구", description: "매장 3곳" },
  { value: "gwangju", label: "광주", description: "매장 2곳" },
];

/** 검색해서 고르기 */
export default function Example() {
  const [city, setCity] = useState("");
  return <Select aria-label="지역" options={CITIES} value={city} onValueChange={setCity} placeholder="지역 고르기" searchable clearable />;
}
