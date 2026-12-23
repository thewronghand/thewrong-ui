import { EmptyState } from "@thewrong/ui/empty-state";
import { Inbox } from "lucide-react";

/** Empty list */
export default function Example() {
  return <EmptyState size="small" icon={<Inbox />} title="No new messages" />;
}
