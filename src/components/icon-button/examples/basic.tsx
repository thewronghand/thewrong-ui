import { IconButton } from "@thewrong/ui/icon-button";
import { Stack } from "@thewrong/ui/stack";
import { Settings, Trash2 } from "lucide-react";

/** 설정과 삭제 */
export default function Example() {
  return (
    <Stack direction="row" gap="small">
      <IconButton aria-label="설정" size="small" appearance="outlined"><Settings /></IconButton>
      <IconButton aria-label="삭제" size="small" variant="danger"><Trash2 /></IconButton>
    </Stack>
  );
}
