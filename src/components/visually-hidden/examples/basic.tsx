import { Text } from "@thewrong/ui/text";
import { VisuallyHidden } from "@thewrong/ui/visually-hidden";

/** 스크린리더에만 들리는 말 */
export default function Example() {
  return <Text size="small">12<VisuallyHidden>개 남음</VisuallyHidden></Text>;
}
