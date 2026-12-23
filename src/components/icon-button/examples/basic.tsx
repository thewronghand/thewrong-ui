import { IconButton } from "@thewrong/ui/icon-button";
import { Stack } from "@thewrong/ui/stack";
import { Settings, Trash2 } from "lucide-react";

/** Settings and delete */
export default function Example() {
  return (
    <Stack direction="row" gap="small">
      <IconButton aria-label="Settings" size="small" appearance="outlined"><Settings /></IconButton>
      <IconButton aria-label="Delete" size="small" variant="danger"><Trash2 /></IconButton>
    </Stack>
  );
}
