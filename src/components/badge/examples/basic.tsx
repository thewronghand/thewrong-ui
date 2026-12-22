import { Badge } from "@thewrong/ui/badge";
import { Stack } from "@thewrong/ui/stack";

/** 상태 표시 */
export default function Example() {
  return (
    <Stack direction="row" gap="small">
      <Badge color="primary">신규</Badge>
      <Badge color="success" variant="weak">완료</Badge>
      <Badge color="error" variant="weak">품절</Badge>
    </Stack>
  );
}
