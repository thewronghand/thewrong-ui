import { Stack } from "@thewrong/ui/stack";
import { StatusDot } from "@thewrong/ui/status-dot";

/** Server status */
export default function Example() {
  return (
    <Stack direction="row" gap="small">
      <StatusDot color="success" isPulsing>Up</StatusDot>
      <StatusDot color="error">Down</StatusDot>
    </Stack>
  );
}
