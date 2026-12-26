import type { Meta, StoryObj } from "@storybook/react";
import { LoadingSpinner, InlineSpinner, Spinner } from "./LoadingSpinner";
import BasicExample from "./examples/basic";

const meta = {
  title: "Components/LoadingSpinner",
  component: LoadingSpinner,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    size: { control: "radio", options: ["small", "medium", "large"] },
    message: { control: "text" },
  },
} satisfies Meta<typeof LoadingSpinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { message: "데이터를 불러오는 중이에요...", size: "medium" },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-8">
      {(["small", "medium", "large"] as const).map((s) => (
        <div key={s} className="flex flex-col items-center gap-2">
          <Spinner size={s} />
          <span className="text-xs text-fg-muted">{s}</span>
        </div>
      ))}
    </div>
  ),
};

export const Inline: Story = {
  render: () => <InlineSpinner />,
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
