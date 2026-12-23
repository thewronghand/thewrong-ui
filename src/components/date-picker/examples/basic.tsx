import { Button } from "@thewrong/ui/button";
import { DatePicker } from "@thewrong/ui/date-picker";
import { CalendarDays } from "lucide-react";
import { useState } from "react";

/** Pick from a calendar */
export default function Example() {
  const [date, setDate] = useState("2026-12-24");
  return (
    <DatePicker value={date} onValueChange={setDate}>
      <Button size="small" appearance="outlined" leadingIcon={<CalendarDays size={16} />}>{date}</Button>
    </DatePicker>
  );
}
