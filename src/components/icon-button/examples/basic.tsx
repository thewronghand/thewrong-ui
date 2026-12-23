import { Icon } from "@thewrong/ui/icon";
import { IconButton } from "@thewrong/ui/icon-button";
import { Stack } from "@thewrong/ui/stack";

/** Settings and delete */
export default function Example() {
  return (
    <Stack direction="row" gap="small">
      <IconButton aria-label="Settings" size="small" appearance="outlined"><Icon name="settings" /></IconButton>
      <IconButton aria-label="Delete" size="small" variant="danger"><Icon name="trash" /></IconButton>
    </Stack>
  );
}
