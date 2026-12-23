import type { Meta, StoryObj } from "@storybook/react";
import { CheckboxGroup } from "./CheckboxGroup";
import BasicExample from "./examples/basic";

/** 여러 개를 고르는 체크박스 묶음. */
const meta: Meta<typeof CheckboxGroup> = {
  title: "Components/CheckboxGroup",
  component: CheckboxGroup,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CheckboxGroup>;

const OPTIONS = [
  { value: "email", label: "이메일" },
  { value: "sms", label: "문자", description: "통신사에 따라 요금이 붙습니다" },
  { value: "push", label: "앱 알림" },
  { value: "fax", label: "팩스", disabled: true },
];

export const Default: Story = { args: { label: "알림 받을 곳", options: OPTIONS, defaultValue: ["email"] } };
export const 전체선택: Story = { args: { label: "알림 받을 곳", options: OPTIONS, defaultValue: ["email"], selectAllLabel: "전체" } };
export const 가로: Story = { args: { label: "알림 받을 곳", options: OPTIONS, orientation: "horizontal" } };
export const 오류: Story = { args: { label: "알림 받을 곳", options: OPTIONS, hasError: true, help: "하나 이상 고르세요" } };
export const 비활성: Story = { args: { label: "알림 받을 곳", options: OPTIONS, disabled: true, defaultValue: ["email"] } };

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
