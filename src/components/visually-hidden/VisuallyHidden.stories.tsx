import type { Meta, StoryObj } from "@storybook/react";
import { VisuallyHidden } from "./VisuallyHidden";
import BasicExample from "./examples/basic";

/** 화면에는 숨기고 스크린리더에만 읽힌다. */
const meta: Meta<typeof VisuallyHidden> = {
  title: "Components/VisuallyHidden",
  component: VisuallyHidden,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof VisuallyHidden>;

export const Default: Story = {
  render: () => <p className="text-sm text-fg-default">별 표시 ★<VisuallyHidden>즐겨찾기한 항목</VisuallyHidden> (뒤에 숨은 글자가 있습니다)</p>,
};

/** Tab을 누르면 나타나는 건너뛰기 링크. */
export const 포커스에나타남: Story = {
  render: () => <VisuallyHidden isShownOnFocus><a href="#main">본문으로 건너뛰기</a></VisuallyHidden>,
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
