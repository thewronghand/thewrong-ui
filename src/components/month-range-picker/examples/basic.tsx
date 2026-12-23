import { Button } from "@thewrong/ui/button";
import { MonthRangePicker, type MonthRange } from "@thewrong/ui/month-range-picker";
import { useState } from "react";

const getName = (point: MonthRange["from"]) => (point ? new Date(point.year, point.month - 1).toLocaleString("en", { month: "short" }) : "Any");

/** From month to month */
export default function Example() {
  const [range, setRange] = useState<MonthRange>({ from: { year: 2026, month: 10 }, to: { year: 2026, month: 12 } });
  return (
    <MonthRangePicker value={range} onValueChange={setRange}>
      <Button size="small" appearance="outlined">{getName(range.from)} to {getName(range.to)}</Button>
    </MonthRangePicker>
  );
}
