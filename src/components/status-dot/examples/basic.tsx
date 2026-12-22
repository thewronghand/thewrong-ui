import { Stack } from "@thewrong/ui/stack";
import { StatusDot } from "@thewrong/ui/status-dot";

/** 서버 상태 */
export default function Example() {
  return (
    <Stack direction="row" gap="small">
      <StatusDot color="success" isPulsing>정상</StatusDot>
      <StatusDot color="error">중지</StatusDot>
    </Stack>
  );
}
