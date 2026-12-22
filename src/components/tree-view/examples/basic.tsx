import { TreeView } from "@thewrong/ui/tree-view";
import { FileText, Folder, Image } from "lucide-react";

/** 폴더와 파일 */
export default function Example() {
  return (
    <TreeView
      aria-label="파일"
      defaultValue="cover"
      defaultExpanded={["photos"]}
      items={[
        { value: "photos", label: "사진", icon: <Folder />, children: [{ value: "cover", label: "cover.png", icon: <Image /> }] },
        { value: "readme", label: "안내.md", icon: <FileText /> },
      ]}
    />
  );
}
