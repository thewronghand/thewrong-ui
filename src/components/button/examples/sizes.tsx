import { Button } from "@thewrong/ui/button";
import { Stack } from "@thewrong/ui/stack";

/**
 * 크기
 *
 * 같은 `size`의 Input, Select와 높이가 같다.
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
