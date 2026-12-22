import type { Meta, StoryObj } from "@storybook/react";
import { StatusDot } from "./StatusDot";
import BasicExample from "./examples/basic";

/** 상태를 나타내는 점. 색만으로는 뜻이 전해지지 않으므로 글자를 함께 준다. */
const meta: Meta<typeof StatusDot> = {
  title: "Components/StatusDot",
  component: StatusDot,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof StatusDot>;

export const Default: Story = { args: { color: "success", children: "정상" } };

export const 전체: Story = {
  render: () => (
    <div className="flex flex-col gap-2 text-sm">
      <StatusDot color="neutral">대기</StatusDot>
      <StatusDot color="info" isPulsing>실행 중</StatusDot>
      <StatusDot color="success">성공</StatusDot>
      <StatusDot color="warning">지연</StatusDot>
      <StatusDot color="error">실패</StatusDot>
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
