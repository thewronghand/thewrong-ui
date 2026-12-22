import { Button } from "@thewrong/ui/button";
import { Stack } from "@thewrong/ui/stack";
import { ArrowRight } from "lucide-react";

/** 저장, 취소, 공유 */
export default function Example() {
  return (
    <Stack direction="row" gap="small">
      <Button size="small" trailingIcon={<ArrowRight size={16} />}>저장</Button>
      <Button size="small" variant="secondary">취소</Button>
      <Button size="small" appearance="outlined">공유</Button>
    </Stack>
  );
}
