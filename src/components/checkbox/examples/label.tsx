import { Checkbox } from "@thewrong/ui/checkbox";
import { Stack } from "@thewrong/ui/stack";
import { useState } from "react";

/** 라벨과 값 */
export default function Example() {
  const [isAgreed, setIsAgreed] = useState(false);
  return (
    <Stack gap="small">
      <Checkbox.Line checked={isAgreed} onCheckedChange={setIsAgreed} label="이용 약관에 동의합니다" />
      <Checkbox.Line disabled checked label="필수 항목" />
    </Stack>
  );
}
