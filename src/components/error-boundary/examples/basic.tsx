import { Button } from "@thewrong/ui/button";
import { ErrorBoundary } from "@thewrong/ui/error-boundary";
import { Stack } from "@thewrong/ui/stack";
import { Text } from "@thewrong/ui/text";
import { useState } from "react";

function Price() {
  const [isBroken, setIsBroken] = useState(false);
  if (isBroken) throw new Error("가격을 읽지 못했습니다.");
  return (
    <Stack direction="row" gap="small">
      <Text size="small">48,000원</Text>
      <Button size="mini" variant="tertiary" onClick={() => setIsBroken(true)}>오류 내기</Button>
    </Stack>
  );
}

/** 깨진 자리만 바꾸기 */
export default function Example() {
  return (
    <ErrorBoundary
      fallbackRender={({ reset }) => <Button size="mini" variant="danger" onClick={reset}>가격 다시 불러오기</Button>}
    >
      <Price />
    </ErrorBoundary>
  );
}
