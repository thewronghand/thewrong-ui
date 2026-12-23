import { Textarea } from "@thewrong/ui/textarea";

/** Character count */
export default function Example() {
  return <Textarea label="Product description" maxLength={200} showCount defaultValue="A light, sturdy everyday bag" />;
}
