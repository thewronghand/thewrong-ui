import { Badge } from "@thewrong/ui/badge";
import { Stack } from "@thewrong/ui/stack";

/** Stack in order */
export default function Example() {
  return (
    <Stack gap="xsmall" align="start">
      <Badge>First</Badge>
      <Badge>Second</Badge>
      <Badge>Third</Badge>
    </Stack>
  );
}
