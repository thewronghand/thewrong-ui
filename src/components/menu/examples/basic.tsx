import { IconButton } from "@thewrong/ui/icon-button";
import { Menu } from "@thewrong/ui/menu";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

/** 더 보기 */
export default function Example() {
  return (
    <Menu
      trigger={<IconButton aria-label="더 보기" size="small" appearance="outlined"><MoreHorizontal /></IconButton>}
      items={[
        { label: "이름 바꾸기", icon: <Pencil />, onSelect: () => {} },
        { label: "지우기", icon: <Trash2 />, isDanger: true, onSelect: () => {} },
      ]}
    />
  );
}
