import type { Meta, StoryObj } from "@storybook/react";
import { Heading, Text } from "./Text";
import BasicExample from "./examples/basic";
import ScaleExample from "./examples/scale";

/** 글자 크기와 색을 정해진 단계에서 고른다. 제목은 `Heading`을 쓴다. */
const meta: Meta<typeof Text> = {
  title: "Components/Text",
  component: Text,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Text>;

export const 제목: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      {(["xlarge", "large", "medium", "small", "mini"] as const).map((size) => <Heading key={size} level={2} size={size}>제목 {size}</Heading>)}
    </div>
  ),
};

export const 본문: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-2">
      {(["large", "medium", "small", "mini"] as const).map((size) => <Text key={size} size={size}>본문 {size}</Text>)}
      <Text color="muted">보조 설명</Text>
      <Text color="error" weight="semibold">오류 안내</Text>
      <Text maxLines={1}>한 줄을 넘으면 말줄임표로 자릅니다. 한 줄을 넘으면 말줄임표로 자릅니다. 한 줄을 넘으면 말줄임표로 자릅니다.</Text>
      <Text maxLines={2}>두 줄까지만 보입니다. 두 줄까지만 보입니다. 두 줄까지만 보입니다. 두 줄까지만 보입니다. 두 줄까지만 보입니다. 두 줄까지만 보입니다. 두 줄까지만 보입니다. 두 줄까지만 보입니다.</Text>
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
export const 예제_scale: StoryObj = { parameters: { layout: "padded" }, render: () => <ScaleExample /> };
