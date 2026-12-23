import { Card } from "@thewrong/ui/card";
import { ContextMenu } from "@thewrong/ui/context-menu";
import { Pencil, Trash2 } from "lucide-react";

/** Right-click me */
export default function Example() {
  return (
    <ContextMenu
      items={[
        { label: "Rename", icon: <Pencil />, onSelect: () => {} },
        { label: "Delete", icon: <Trash2 />, onSelect: () => {} },
      ]}
    >
      <Card variant="filled" padding="small">Right-click me</Card>
    </ContextMenu>
  );
}
