import { Stack } from "@thewrong/ui/stack";
import { Heading, Text } from "@thewrong/ui/text";

/**
 * 크기 단계
 *
 * `level`은 문서 구조, `size`는 보이는 크기다. 둘을 따로 정할 수 있다.
 */
export default function Example() {
  return (
    <Stack gap="small">
      <Heading level={2} size="xlarge">연말 재고 점검</Heading>
      <Heading level={3}>준비할 것</Heading>
      <Text>창고별 담당자를 정하고 바코드 기기를 충전합니다.</Text>
      <Text size="small" color="muted">어제 오후 6시에 고침</Text>
    </Stack>
  );
}
