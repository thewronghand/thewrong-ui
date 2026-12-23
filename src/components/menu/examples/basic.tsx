import { Icon } from "@thewrong/ui/icon";
import { IconButton } from "@thewrong/ui/icon-button";
import { Menu } from "@thewrong/ui/menu";

/** More */
export default function Example() {
  return (
    <Menu
      trigger={<IconButton aria-label="More" size="small" appearance="outlined"><Icon name="ellipsis" /></IconButton>}
      items={[
        { label: "Rename", icon: <Icon name="pencil" />, onSelect: () => {} },
        { label: "Delete", icon: <Icon name="trash" />, isDanger: true, onSelect: () => {} },
      ]}
    />
  );
}
