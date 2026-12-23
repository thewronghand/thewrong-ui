import type { Meta, StoryObj } from "@storybook/react";
import { FileText, Folder } from "lucide-react";
import { TreeView } from "./TreeView";
import BasicExample from "./examples/basic";

/** 계층이 있는 목록. ↑·↓로 옮기고 →·←로 펼치고 접는다. */
const meta: Meta<typeof TreeView> = {
  title: "Components/TreeView",
  component: TreeView,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof TreeView>;

export const Default: Story = {
  render: () => (
    <div className="w-64">
      <TreeView
        aria-label="파일"
        defaultExpanded={["src", "components"]}
        defaultValue="button"
        items={[
          { value: "src", label: "src", icon: <Folder />, children: [
            { value: "components", label: "components", icon: <Folder />, children: [{ value: "button", label: "Button.tsx", icon: <FileText /> }, { value: "card", label: "Card.tsx", icon: <FileText /> }] },
            { value: "index", label: "index.ts", icon: <FileText /> },
          ] },
          { value: "tests", label: "tests", icon: <Folder />, children: [{ value: "menu-test", label: "menu.test.ts" }] },
          { value: "lock", label: "package-lock.json", icon: <FileText />, disabled: true },
        ]}
      />
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
