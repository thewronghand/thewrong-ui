import type { Meta, StoryObj } from "@storybook/react";
import { RangeSlider } from "./RangeSlider";
import BasicExample from "./examples/basic";

/** 두 손잡이로 범위를 고른다. 값 하나면 `Slider`를 쓴다. */
const meta: Meta<typeof RangeSlider> = {
  title: "Components/RangeSlider",
  component: RangeSlider,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof RangeSlider>;

export const Default: Story = {
  render: () => (
    <div className="max-w-sm">
      <RangeSlider aria-label="가격" min={0} max={100000} step={1000} defaultValue={[20000, 60000]} formatValue={(value) => `${value.toLocaleString("ko-KR")}원`} />
    </div>
  ),
};

export const 상태: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-6">
      <RangeSlider aria-label="전체" defaultValue={[0, 100]} />
      <RangeSlider aria-label="최소 간격 20" defaultValue={[40, 60]} minGap={20} />
      <RangeSlider aria-label="비활성" defaultValue={[30, 70]} disabled />
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
