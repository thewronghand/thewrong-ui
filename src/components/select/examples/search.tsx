import { Select } from "@thewrong/ui/select";
import { useState } from "react";

const CITIES = [
  { value: "seoul", label: "Seoul", description: "12 stores" },
  { value: "busan", label: "Busan", description: "5 stores" },
  { value: "daegu", label: "Daegu", description: "3 stores" },
  { value: "gwangju", label: "Gwangju", description: "2 stores" },
];

/** Search and pick */
export default function Example() {
  const [city, setCity] = useState("");
  return <Select aria-label="Region" options={CITIES} value={city} onValueChange={setCity} placeholder="Choose a region" searchable clearable />;
}
