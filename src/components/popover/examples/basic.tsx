import { Button } from "@thewrong/ui/button";
import { Popover } from "@thewrong/ui/popover";
import { Stack } from "@thewrong/ui/stack";
import { Switch } from "@thewrong/ui/switch";

/** 작은 설정 */
export default function Example() {
  return (
    <Popover
      trigger={<Button size="small" variant="tertiary">보기 설정</Button>}
      content={
        <Stack gap="small" style={{ padding: 16 }}>
          <Switch size="small" defaultChecked label="완료한 일 보기" />
          <Switch size="small" label="조밀하게" />
        </Stack>
      }
    />
  );
}
