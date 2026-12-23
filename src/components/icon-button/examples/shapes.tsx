import { IconButton } from "@thewrong/ui/icon-button";
import { Stack } from "@thewrong/ui/stack";
import { Mic } from "lucide-react";

/**
 * Shapes and sizes
 *
 * `size` also sets the icon size, so leave it off the svg.
 */
export default function Example() {
  return (
    <Stack direction="row" gap="small" wrap="wrap">
      <IconButton aria-label="Record" size="mini"><Mic /></IconButton>
      <IconButton aria-label="Record" size="small" appearance="outlined"><Mic /></IconButton>
      <IconButton aria-label="Record" size="medium" appearance="filled"><Mic /></IconButton>
      <IconButton aria-label="Record" size="large" variant="primary" appearance="filled" shape="circle"><Mic /></IconButton>
    </Stack>
  );
}
