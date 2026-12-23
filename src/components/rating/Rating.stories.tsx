import type { Meta, StoryObj } from "@storybook/react";
import { Heart } from "lucide-react";
import { Rating } from "./Rating";
import BasicExample from "./examples/basic";

/** 별점. 읽기 전용은 소수점까지 채워 보인다. */
const meta: Meta<typeof Rating> = {
  title: "Components/Rating",
  component: Rating,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Rating>;

export const Default: Story = { args: { "aria-label": "만족도", defaultValue: 3 } };

export const 읽기전용: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(["small", "medium", "large"] as const).map((size) => <Rating key={size} readOnly value={4.3} size={size} />)}
    </div>
  ),
};

export const 상태: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Rating aria-label="비활성" defaultValue={2} disabled />
      <Rating aria-label="좋아요" defaultValue={2} max={3} icon={<Heart />} />
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
