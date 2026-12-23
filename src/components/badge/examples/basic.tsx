import { Badge } from "@thewrong/ui/badge";
import { Stack } from "@thewrong/ui/stack";

/** Status */
export default function Example() {
  return (
    <Stack direction="row" gap="small">
      <Badge color="primary">New</Badge>
      <Badge color="success" variant="weak">Done</Badge>
      <Badge color="error" variant="weak">Sold out</Badge>
    </Stack>
  );
}
