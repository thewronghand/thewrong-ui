import { Stack } from "@thewrong/ui/stack";
import { Heading, Text } from "@thewrong/ui/text";

/**
 * Type scale
 *
 * `level` sets the document structure and `size` sets how big it looks. They are independent.
 */
export default function Example() {
  return (
    <Stack gap="small">
      <Heading level={2} size="xlarge">Year-end stock check</Heading>
      <Heading level={3}>What to prepare</Heading>
      <Text>Assign someone to each warehouse and charge the scanners.</Text>
      <Text size="small" color="muted">Edited yesterday at 6 PM</Text>
    </Stack>
  );
}
