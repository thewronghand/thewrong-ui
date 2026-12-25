import { Stack } from "@thewrong/ui/stack";
import { TruncatedText } from "@thewrong/ui/truncated-text";

/** Tooltip only when it's cut off */
export default function Example() {
  return (
    <div style={{ width: 200 }}>
      <Stack gap="xsmall">
        <TruncatedText>Demo.wav</TruncatedText>
        <TruncatedText>Live at the riverside hall, second night.wav</TruncatedText>
      </Stack>
    </div>
  );
}
