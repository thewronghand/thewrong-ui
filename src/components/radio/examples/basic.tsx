import { Radio } from "@thewrong/ui/radio";
import { useState } from "react";

const WAYS = [
  { value: "card", label: "신용카드" },
  { value: "bank", label: "계좌 이체" },
];

/** 결제 방법 */
export default function Example() {
  const [way, setWay] = useState("card");
  return (
    <Radio.Group aria-label="결제 방법">
      {WAYS.map(({ value, label }) => (
        <Radio.Item key={value} name="way" value={value} checked={way === value} onChange={() => setWay(value)}>{label}</Radio.Item>
      ))}
    </Radio.Group>
  );
}
