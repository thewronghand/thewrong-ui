import { Button } from "@thewrong/ui/button";
import { Icon } from "@thewrong/ui/icon";
import { Stack } from "@thewrong/ui/stack";

/** Save, cancel, share */
export default function Example() {
  return (
    <Stack direction="row" gap="small">
      <Button size="small" trailingIcon={<Icon name="arrow-right" size={16} />}>Save</Button>
      <Button size="small" variant="secondary">Cancel</Button>
      <Button size="small" appearance="outlined">Share</Button>
    </Stack>
  );
}
