import { CodeDiff } from "@thewrong/ui/code-diff";

/** Changed lines */
export default function Example() {
  return <CodeDiff title="price.ts" before="const fee = 3000;" after="const fee = 2500;" />;
}
