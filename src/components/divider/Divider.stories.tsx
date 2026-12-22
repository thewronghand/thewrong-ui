import type { Meta, StoryObj } from "@storybook/react";
import { Divider } from "./Divider";

/** 구역을 나누는 선. */
const meta: Meta<typeof Divider> = {
  title: "Components/Divider",
  component: Divider,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Divider>;

export const Default: Story = {
  render: () => (
    <div className="flex flex-col gap-4 text-sm text-fg-default">
      <p>위 내용</p><Divider /><p>아래 내용</p><Divider>또는</Divider>
      <div className="flex h-5 items-center gap-3"><span>수정</span><Divider orientation="vertical" /><span>삭제</span></div>
    </div>
  ),
};
