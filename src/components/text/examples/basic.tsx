import { Stack } from "@thewrong/ui/stack";
import { Heading, Text } from "@thewrong/ui/text";

/** 제목과 본문 */
export default function Example() {
  return (
    <Stack direction="row" gap="small" align="baseline">
      <Heading level={4}>제목</Heading>
      <Text size="small" color="muted">보조 글자</Text>
    </Stack>
  );
}
