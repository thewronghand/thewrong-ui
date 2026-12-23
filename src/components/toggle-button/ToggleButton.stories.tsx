import type { Meta, StoryObj } from "@storybook/react";
import { Bold, Italic, Pin, Underline } from "lucide-react";
import { ButtonGroup } from "@/components/button-group";
import { ToggleButton } from "./ToggleButton";
import BasicExample from "./examples/basic";

/** 켜고 끄는 버튼. 누른 상태를 `aria-pressed`로 알린다. */
const meta: Meta<typeof ToggleButton> = {
  title: "Components/ToggleButton",
  component: ToggleButton,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof ToggleButton>;

export const Default: Story = { args: { children: <><Pin />고정</>, defaultPressed: true } };

export const 서식도구: Story = {
  render: () => (
    <ButtonGroup aria-label="글자 서식">
      <ToggleButton aria-label="굵게" defaultPressed><Bold /></ToggleButton>
      <ToggleButton aria-label="기울임"><Italic /></ToggleButton>
      <ToggleButton aria-label="밑줄" disabled><Underline /></ToggleButton>
    </ButtonGroup>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
