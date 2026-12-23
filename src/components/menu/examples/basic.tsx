import { IconButton } from "@thewrong/ui/icon-button";
import { Menu } from "@thewrong/ui/menu";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

/** More */
export default function Example() {
  return (
    <Menu
      trigger={<IconButton aria-label="More" size="small" appearance="outlined"><MoreHorizontal /></IconButton>}
      items={[
        { label: "Rename", icon: <Pencil />, onSelect: () => {} },
        { label: "Delete", icon: <Trash2 />, isDanger: true, onSelect: () => {} },
      ]}
    />
  );
}
