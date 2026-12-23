import { Icon } from "@thewrong/ui/icon";
import { Stack } from "@thewrong/ui/stack";
import { ToggleButton } from "@thewrong/ui/toggle-button";

/** Text formatting */
export default function Example() {
  return (
    <Stack direction="row" gap="xsmall">
      <ToggleButton size="small" aria-label="Bold" defaultPressed><Icon name="bold" size={16} /></ToggleButton>
      <ToggleButton size="small" aria-label="Italic"><Icon name="italic" size={16} /></ToggleButton>
    </Stack>
  );
}
