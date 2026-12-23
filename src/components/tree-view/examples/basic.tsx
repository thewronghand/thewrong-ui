import { TreeView } from "@thewrong/ui/tree-view";
import { FileText, Folder, Image } from "lucide-react";

/** Folders and files */
export default function Example() {
  return (
    <TreeView
      aria-label="Files"
      defaultValue="cover"
      defaultExpanded={["photos"]}
      items={[
        { value: "photos", label: "Photo", icon: <Folder />, children: [{ value: "cover", label: "cover.png", icon: <Image /> }] },
        { value: "readme", label: "readme.md", icon: <FileText /> },
      ]}
    />
  );
}
