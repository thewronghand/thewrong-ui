import { EmptyState } from "@thewrong/ui/empty-state";
import { Icon } from "@thewrong/ui/icon";

/** Empty list */
export default function Example() {
  return <EmptyState size="small" icon={<Icon name="inbox" />} title="No new messages" />;
}
