import { Stack } from "@thewrong/ui/stack";
import { Heading, Text } from "@thewrong/ui/text";

/** Heading and text */
export default function Example() {
  return (
    <Stack direction="row" gap="small" align="baseline">
      <Heading level={4}>Heading</Heading>
      <Text size="small" color="muted">Supporting text</Text>
    </Stack>
  );
}
