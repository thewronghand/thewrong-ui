import { Stack } from "@thewrong/ui/stack";
import { Switch } from "@thewrong/ui/switch";
import { useState } from "react";

/**
 * 라벨과 값
 *
 * `label`을 주면 글자를 눌러도 바뀐다.
 */
export default function Example() {
  const [isOn, setIsOn] = useState(true);
  return (
    <Stack gap="small">
      <Switch checked={isOn} onCheckedChange={setIsOn} label={isOn ? "알림 받는 중" : "알림 꺼짐"} />
      <Switch size="small" label="작은 스위치" />
      <Switch disabled label="바꿀 수 없음" />
    </Stack>
  );
}
