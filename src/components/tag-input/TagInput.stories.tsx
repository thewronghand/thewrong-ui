import type { Meta, StoryObj } from "@storybook/react";
import { TagInput } from "./TagInput";
import BasicExample from "./examples/basic";

/** 여러 낱말을 태그로 넣는 입력. Enter나 쉼표로 더하고 Backspace로 지운다. */
const meta: Meta<typeof TagInput> = {
  title: "Components/TagInput",
  component: TagInput,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof TagInput>;

export const Default: Story = { args: { "aria-label": "태그", defaultValue: ["디자인", "리액트"], placeholder: "태그 추가" } };

export const 추천과제한: Story = {
  args: { "aria-label": "기술", options: ["React", "Vue", "Svelte", "Solid"], maxTags: 3, placeholder: "최대 3개" },
};

export const 상태: Story = {
  render: () => (
    <div className="flex max-w-xs flex-col gap-3">
      {(["mini", "small", "medium", "large"] as const).map((size) => <TagInput key={size} aria-label={size} size={size} defaultValue={["하나", "둘"]} />)}
      <TagInput aria-label="오류" hasError defaultValue={["오류"]} />
      <TagInput aria-label="비활성" disabled defaultValue={["비활성"]} />
      <TagInput aria-label="많은 태그" defaultValue={["하나", "두 번째", "세 번째로 긴 태그", "넷", "다섯 번째", "여섯"]} />
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
