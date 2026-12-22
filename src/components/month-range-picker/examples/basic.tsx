import { Button } from "@thewrong/ui/button";
import { MonthRangePicker, type MonthRange } from "@thewrong/ui/month-range-picker";
import { useState } from "react";

/** 몇 월부터 몇 월까지 */
export default function Example() {
  const [range, setRange] = useState<MonthRange>({ from: { year: 2026, month: 10 }, to: { year: 2026, month: 12 } });
  return (
    <MonthRangePicker value={range} onValueChange={setRange}>
      <Button size="small" appearance="outlined">{range.from?.month}월 ~ {range.to?.month}월</Button>
    </MonthRangePicker>
  );
}
