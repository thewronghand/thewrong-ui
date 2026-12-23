import { Card } from "@thewrong/ui/card";
import { ContextMenu } from "@thewrong/ui/context-menu";
import { Icon } from "@thewrong/ui/icon";

/** Right-click me */
export default function Example() {
  return (
    <ContextMenu
      items={[
        { label: "Rename", icon: <Icon name="pencil" />, onSelect: () => {} },
        { label: "Delete", icon: <Icon name="trash" />, onSelect: () => {} },
      ]}
    >
      <Card variant="filled" padding="small">Right-click me</Card>
    </ContextMenu>
  );
}
