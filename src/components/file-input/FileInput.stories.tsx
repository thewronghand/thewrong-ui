import type { Meta, StoryObj } from "@storybook/react";
import { FileInput } from "./FileInput";
import BasicExample from "./examples/basic";

/** 파일을 고르거나 끌어다 놓는 입력. 올리기는 하지 않고 `File[]`만 넘긴다. */
const meta: Meta<typeof FileInput> = {
  title: "Components/FileInput",
  component: FileInput,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof FileInput>;

export const Default: Story = {
  args: { "aria-label": "첨부 파일", multiple: true, accept: "image/*,.pdf", maxSize: 5 * 1024 * 1024, description: "이미지나 PDF, 5MB 이하" },
};

export const 파일있음: Story = {
  render: () => (
    <FileInput
      aria-label="첨부 파일"
      multiple
      defaultValue={[new File(["내용"], "주간 보고.pdf", { type: "application/pdf" }), new File(["x".repeat(20480)], "아주-아주-긴-이름을-가진-스크린샷-2026-12-22-오후-2시-30분-정리본-최종.png", { type: "image/png" })]}
    />
  ),
};

export const 상태: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <FileInput aria-label="오류" hasError description="파일을 하나 이상 넣으세요" />
      <FileInput aria-label="비활성" disabled />
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
