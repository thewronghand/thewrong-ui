import { TimeInput } from "@thewrong/ui/time-picker";
import { useState } from "react";

/** 시간 적기 */
export default function Example() {
  const [time, setTime] = useState("14:30");
  return <TimeInput size="small" precision="minute" value={time} onValueChange={setTime} />;
}
