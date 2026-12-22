import type { Meta, StoryObj } from "@storybook/react";
import { Bell, Pencil, Settings, Trash2 } from "lucide-react";
import { IconButton } from "./IconButton";
import BasicExample from "./examples/basic";
import ShapesExample from "./examples/shapes";

/** 아이콘만 있는 버튼. 글자가 없으므로 `aria-label`이 필수다. */
const meta: Meta<typeof IconButton> = {
  title: "Components/IconButton",
  component: IconButton,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof IconButton>;

export const Default: Story = { args: { "aria-label": "설정", children: <Settings /> } };

export const 모양과색: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(["transparent", "outlined", "filled"] as const).map((appearance) => (
        <div key={appearance} className="flex items-center gap-2">
          <IconButton aria-label="알림" appearance={appearance}><Bell /></IconButton>
          <IconButton aria-label="수정" appearance={appearance} variant="primary"><Pencil /></IconButton>
          <IconButton aria-label="삭제" appearance={appearance} variant="danger"><Trash2 /></IconButton>
          <IconButton aria-label="알림(원형)" appearance={appearance} shape="circle"><Bell /></IconButton>
          <IconButton aria-label="저장 중" appearance={appearance} loading><Pencil /></IconButton>
          <IconButton aria-label="비활성" appearance={appearance} disabled><Pencil /></IconButton>
        </div>
      ))}
    </div>
  ),
};

export const 크기: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      {(["mini", "small", "medium", "large"] as const).map((size) => (
        <IconButton key={size} aria-label={size} size={size} appearance="outlined"><Settings /></IconButton>
      ))}
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
export const 예제_shapes: StoryObj = { parameters: { layout: "padded" }, render: () => <ShapesExample /> };
