import type { Meta, StoryObj } from "@storybook/react";
import { InfoTooltip } from "./InfoTooltip";
import BasicExample from "./examples/basic";

const meta = {
  title: "Components/InfoTooltip",
  component: InfoTooltip,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    position: {
      control: "select",
      options: ["top", "bottom", "left", "right"],
    },
  },
} satisfies Meta<typeof InfoTooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    content: "이 항목에 대한 부가 설명입니다. 물음표에 올리거나 누르면 보여요.",
    position: "top",
  },
};

export const WithLabel: Story = {
  args: { content: "" },
  render: () => (
    <div className="flex items-center gap-1.5 text-sm text-fg-default">
      <span>정산 수수료</span>
      <InfoTooltip aria-label="정산 수수료 도움말" content="정산 시 차감되는 수수료입니다. VAT 별도." />
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
