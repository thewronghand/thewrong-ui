import { Avatar } from "@thewrong/ui/avatar";
import { Stack } from "@thewrong/ui/stack";
import { StatusDot } from "@thewrong/ui/status-dot";

/**
 * Sizes and status
 *
 * Falls back to initials when there is no photo or it fails to load.
 */
export default function Example() {
  return (
    <Stack direction="row" gap="small">
      <Avatar name="Maya Chen" size="mini" />
      <Avatar name="Maya Chen" size="small" shape="square" />
      <Avatar name="Maya Chen" size="medium" />
      <Avatar name="Maya Chen" size="large" indicator={<StatusDot color="success" aria-label="Online" />} />
    </Stack>
  );
}
