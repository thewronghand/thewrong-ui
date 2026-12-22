import { Stack } from "@thewrong/ui/stack";
import { TableCheckbox } from "@thewrong/ui/table-checkbox";
import { useState } from "react";

/** 행 선택 */
export default function Example() {
  const [isChecked, setIsChecked] = useState(true);
  return (
    <Stack direction="row" gap="small">
      <TableCheckbox checked={isChecked} onCheckedChange={setIsChecked} ariaLabel="행 선택" />
      <TableCheckbox checked={false} indeterminate onCheckedChange={() => {}} ariaLabel="전체 선택" />
    </Stack>
  );
}
