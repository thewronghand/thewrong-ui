import { Radio } from "@thewrong/ui/radio";
import { useState } from "react";

const WAYS = [
  { value: "card", label: "Credit card" },
  { value: "bank", label: "Bank transfer" },
];

/** Payment method */
export default function Example() {
  const [way, setWay] = useState("card");
  return (
    <Radio.Group aria-label="Payment method">
      {WAYS.map(({ value, label }) => (
        <Radio.Item key={value} name="way" value={value} checked={way === value} onChange={() => setWay(value)}>{label}</Radio.Item>
      ))}
    </Radio.Group>
  );
}
