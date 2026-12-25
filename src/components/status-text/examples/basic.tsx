import { Stack } from "@thewrong/ui/stack";
import { StatusText } from "@thewrong/ui/status-text";

/** What just happened */
export default function Example() {
  return (
    <Stack gap="xsmall">
      <StatusText loading>Saving…</StatusText>
      <StatusText color="success">Saved</StatusText>
      <StatusText color="warning">Working offline</StatusText>
      <StatusText color="error">Connection lost</StatusText>
    </Stack>
  );
}
