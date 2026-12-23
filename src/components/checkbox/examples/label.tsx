import { Checkbox } from "@thewrong/ui/checkbox";
import { Stack } from "@thewrong/ui/stack";
import { useState } from "react";

/** Label and value */
export default function Example() {
  const [isAgreed, setIsAgreed] = useState(false);
  return (
    <Stack gap="small">
      <Checkbox.Line checked={isAgreed} onCheckedChange={setIsAgreed} label="I agree to the terms" />
      <Checkbox.Line disabled checked label="Required" />
    </Stack>
  );
}
