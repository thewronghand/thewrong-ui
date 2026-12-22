import { IconButton } from "@thewrong/ui/icon-button";
import { Stack } from "@thewrong/ui/stack";
import { Mic } from "lucide-react";

/**
 * 모양과 크기
 *
 * 아이콘 크기는 `size`가 정하므로 svg에 따로 적지 않는다.
 */
export default function Example() {
  return (
    <Stack direction="row" gap="small" wrap="wrap">
      <IconButton aria-label="녹음" size="mini"><Mic /></IconButton>
      <IconButton aria-label="녹음" size="small" appearance="outlined"><Mic /></IconButton>
      <IconButton aria-label="녹음" size="medium" appearance="filled"><Mic /></IconButton>
      <IconButton aria-label="녹음" size="large" variant="primary" appearance="filled" shape="circle"><Mic /></IconButton>
    </Stack>
  );
}
