import { Icon } from "@thewrong/ui/icon";
import { IconButton } from "@thewrong/ui/icon-button";
import { Stack } from "@thewrong/ui/stack";

/**
 * Shapes and sizes
 *
 * `size` also sets the icon size, so leave it off the svg.
 */
export default function Example() {
  return (
    <Stack direction="row" gap="small" wrap="wrap">
      <IconButton aria-label="Record" size="mini"><Icon name="mic" /></IconButton>
      <IconButton aria-label="Record" size="small" appearance="outlined"><Icon name="mic" /></IconButton>
      <IconButton aria-label="Record" size="medium" appearance="filled"><Icon name="mic" /></IconButton>
      <IconButton aria-label="Record" size="large" variant="primary" appearance="filled" shape="circle"><Icon name="mic" /></IconButton>
    </Stack>
  );
}
