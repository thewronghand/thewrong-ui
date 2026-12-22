import { DateInput } from "@thewrong/ui/date-input";
import { useState } from "react";

/** 날짜 적기 */
export default function Example() {
  const [date, setDate] = useState("2026-12-24");
  return <DateInput size="small" aria-label="날짜" value={date} onValueChange={setDate} />;
}
