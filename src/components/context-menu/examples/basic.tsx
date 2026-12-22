import { Card } from "@thewrong/ui/card";
import { ContextMenu } from "@thewrong/ui/context-menu";
import { Pencil, Trash2 } from "lucide-react";

/** 오른쪽 클릭 */
export default function Example() {
  return (
    <ContextMenu
      items={[
        { label: "이름 바꾸기", icon: <Pencil />, onSelect: () => {} },
        { label: "지우기", icon: <Trash2 />, onSelect: () => {} },
      ]}
    >
      <Card variant="filled" padding="small">오른쪽 클릭</Card>
    </ContextMenu>
  );
}
