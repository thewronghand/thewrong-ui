import { Stack } from "@thewrong/ui/stack";
import { TableCheckbox } from "@thewrong/ui/table-checkbox";
import { useState } from "react";

/** Select row */
export default function Example() {
  const [isChecked, setIsChecked] = useState(true);
  return (
    <Stack direction="row" gap="small">
      <TableCheckbox checked={isChecked} onCheckedChange={setIsChecked} ariaLabel="Select row" />
      <TableCheckbox checked={false} indeterminate onCheckedChange={() => {}} ariaLabel="Select all" />
    </Stack>
  );
}
