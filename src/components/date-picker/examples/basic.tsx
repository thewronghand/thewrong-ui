import { Button } from "@thewrong/ui/button";
import { DatePicker } from "@thewrong/ui/date-picker";
import { Icon } from "@thewrong/ui/icon";
import { useState } from "react";

/** Pick from a calendar */
export default function Example() {
  const [date, setDate] = useState("2026-12-24");
  return (
    <DatePicker value={date} onValueChange={setDate}>
      <Button size="small" appearance="outlined" leadingIcon={<Icon name="calendar-days" size={16} />}>{date}</Button>
    </DatePicker>
  );
}
