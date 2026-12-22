import { Stack } from "@thewrong/ui/stack";
import { ToggleButton } from "@thewrong/ui/toggle-button";
import { Bold, Italic } from "lucide-react";

/** 글자 서식 */
export default function Example() {
  return (
    <Stack direction="row" gap="xsmall">
      <ToggleButton size="small" aria-label="굵게" defaultPressed><Bold size={16} /></ToggleButton>
      <ToggleButton size="small" aria-label="기울임"><Italic size={16} /></ToggleButton>
    </Stack>
  );
}
