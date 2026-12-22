import type { Meta, StoryObj } from "@storybook/react";
import { NumberInput } from "./NumberInput";

/** 늘리고 줄이는 버튼이 있는 숫자 입력. 값은 숫자이고 비면 null이다. */
const meta: Meta<typeof NumberInput> = {
  title: "Components/NumberInput",
  component: NumberInput,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof NumberInput>;

export const Default: Story = { args: { "aria-label": "수량", defaultValue: 1, min: 0, max: 10 } };

export const 상태: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-3">
      {(["mini", "small", "medium", "large"] as const).map((size) => <NumberInput key={size} aria-label={size} size={size} defaultValue={3} />)}
      <NumberInput aria-label="비율" defaultValue={0.5} step={0.1} decimalPlaces={1} min={0} max={1} />
      <NumberInput aria-label="비활성" defaultValue={3} disabled />
    </div>
  ),
};
