import { SegmentedControl } from "@thewrong/ui/segmented-control";
import { useState } from "react";

const PERIODS = [
  { value: "month", label: "Monthly" },
  { value: "year", label: "Yearly" },
];

/** One of two */
export default function Example() {
  const [period, setPeriod] = useState("month");
  return <SegmentedControl aria-label="Period" value={period} onValueChange={setPeriod} options={PERIODS} />;
}
