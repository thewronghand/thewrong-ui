import type { Meta, StoryObj } from "@storybook/react";
import { ContextMenu } from "./ContextMenu";
import BasicExample from "./examples/basic";

/** 오른쪽 클릭, 길게 누르기, Shift+F10으로 여는 메뉴. */
const meta: Meta<typeof ContextMenu> = {
  title: "Components/ContextMenu",
  component: ContextMenu,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof ContextMenu>;

export const Default: Story = {
  render: () => (
    <ContextMenu menuLabel="파일 동작" items={[{ label: "열기" }, { label: "복사", shortcut: "mod+c" }, { type: "separator" }, { label: "삭제", isDanger: true }]}>
      <div tabIndex={0} className="flex h-40 items-center justify-center rounded-surface border border-dashed border-border-default text-sm text-fg-muted">
        여기를 오른쪽 클릭하세요
      </div>
    </ContextMenu>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
