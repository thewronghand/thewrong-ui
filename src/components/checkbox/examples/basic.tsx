import { Checkbox } from "@thewrong/ui/checkbox";
import { Stack } from "@thewrong/ui/stack";

/** Select and agree */
export default function Example() {
  return (
    <Stack direction="row" gap="small">
      <Checkbox.Line aria-label="Select" defaultChecked />
      <Checkbox.Circle aria-label="Agree" defaultChecked />
    </Stack>
  );
}
