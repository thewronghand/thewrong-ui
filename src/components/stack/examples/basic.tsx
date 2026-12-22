import { Badge } from "@thewrong/ui/badge";
import { Stack } from "@thewrong/ui/stack";

/** 차례로 쌓기 */
export default function Example() {
  return (
    <Stack gap="xsmall" align="start">
      <Badge>첫째</Badge>
      <Badge>둘째</Badge>
      <Badge>셋째</Badge>
    </Stack>
  );
}
