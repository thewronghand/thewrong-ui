import { Avatar } from "@thewrong/ui/avatar";
import { Stack } from "@thewrong/ui/stack";
import { StatusDot } from "@thewrong/ui/status-dot";

/**
 * 크기와 상태
 *
 * 사진이 없거나 불러오지 못하면 이름의 앞 글자를 보여 준다.
 */
export default function Example() {
  return (
    <Stack direction="row" gap="small">
      <Avatar name="김서연" size="mini" />
      <Avatar name="김서연" size="small" shape="square" />
      <Avatar name="김서연" size="medium" />
      <Avatar name="김서연" size="large" indicator={<StatusDot color="success" aria-label="접속 중" />} />
    </Stack>
  );
}
