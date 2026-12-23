import { Button } from "@thewrong/ui/button";
import { Stack } from "@thewrong/ui/stack";

/**
 * Sizes
 *
 * Same height as an Input or Select of the same `size`.
 */
export default function Example() {
  return (
    <Stack direction="row" gap="small" align="end" wrap="wrap">
      <Button size="mini">mini</Button>
      <Button size="small">small</Button>
      <Button size="medium">medium</Button>
      <Button size="large">large</Button>
    </Stack>
  );
}
