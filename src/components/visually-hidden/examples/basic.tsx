import { Text } from "@thewrong/ui/text";
import { VisuallyHidden } from "@thewrong/ui/visually-hidden";

/** Heard only by screen readers */
export default function Example() {
  return <Text size="small">12<VisuallyHidden> left in stock</VisuallyHidden></Text>;
}
