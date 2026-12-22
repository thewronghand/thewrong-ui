import { EmptyState } from "@thewrong/ui/empty-state";
import { Inbox } from "lucide-react";

/** 비어 있는 목록 */
export default function Example() {
  return <EmptyState size="small" icon={<Inbox />} title="새 문의가 없습니다" />;
}
