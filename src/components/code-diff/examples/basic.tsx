import { CodeDiff } from "@thewrong/ui/code-diff";

/** 바뀐 줄 */
export default function Example() {
  return <CodeDiff title="price.ts" before="const fee = 3000;" after="const fee = 2500;" />;
}
