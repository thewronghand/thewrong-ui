import { DateInput } from "@thewrong/ui/date-input";
import { useState } from "react";

/** Type a date */
export default function Example() {
  const [date, setDate] = useState("2026-12-24");
  return <DateInput size="small" aria-label="Date" value={date} onValueChange={setDate} />;
}
