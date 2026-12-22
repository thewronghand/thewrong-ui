import { Checkbox } from "@thewrong/ui/checkbox";
import { Stack } from "@thewrong/ui/stack";

/** 선택과 동의 */
export default function Example() {
  return (
    <Stack direction="row" gap="small">
      <Checkbox.Line aria-label="선택" defaultChecked />
      <Checkbox.Circle aria-label="동의" defaultChecked />
    </Stack>
  );
}
