import { SegmentedControl } from "@thewrong/ui/segmented-control";
import { useState } from "react";

const PERIODS = [
  { value: "month", label: "월간" },
  { value: "year", label: "연간" },
];

/** 둘 중 하나 */
export default function Example() {
  const [period, setPeriod] = useState("month");
  return <SegmentedControl aria-label="기간" value={period} onValueChange={setPeriod} options={PERIODS} />;
}
