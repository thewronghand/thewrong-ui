import { Stack } from "@thewrong/ui/stack";
import { ToggleButton } from "@thewrong/ui/toggle-button";
import { Bold, Italic } from "lucide-react";

/** Text formatting */
export default function Example() {
  return (
    <Stack direction="row" gap="xsmall">
      <ToggleButton size="small" aria-label="Bold" defaultPressed><Bold size={16} /></ToggleButton>
      <ToggleButton size="small" aria-label="Italic"><Italic size={16} /></ToggleButton>
    </Stack>
  );
}
