import { TagInput } from "@thewrong/ui/tag-input";

/** 참석자 */
export default function Example() {
  return <TagInput size="small" aria-label="참석자" defaultValue={["서연", "지훈"]} />;
}
