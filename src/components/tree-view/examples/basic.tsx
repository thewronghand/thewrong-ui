import { Icon } from "@thewrong/ui/icon";
import { TreeView } from "@thewrong/ui/tree-view";

/** Folders and files */
export default function Example() {
  return (
    <TreeView
      aria-label="Files"
      defaultValue="cover"
      defaultExpanded={["photos"]}
      items={[
        { value: "photos", label: "Photo", icon: <Icon name="folder" />, children: [{ value: "cover", label: "cover.png", icon: <Icon name="image" /> }] },
        { value: "readme", label: "readme.md", icon: <Icon name="file-text" /> },
      ]}
    />
  );
}
