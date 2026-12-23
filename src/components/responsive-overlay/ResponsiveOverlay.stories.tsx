import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { Button } from "@/components/button";
import { Input } from "@/components/input";
import { ResponsiveOverlay } from "./ResponsiveOverlay";
import BasicExample from "./examples/basic";

/** 넓은 화면에서는 모달이나 드로어, 640px 미만에서는 바텀시트. */
const meta = {
  title: "Components/ResponsiveOverlay",
  component: ResponsiveOverlay,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  args: { children: null },
} satisfies Meta<typeof ResponsiveOverlay>;

export default meta;
type Story = StoryObj<typeof meta>;

const story = (text: string) => ({ docs: { description: { story: text } } });
const mobile = { viewport: { value: "mobile", isRotated: false } };

export const 세_가지_모양: Story = {
  parameters: story("variant는 넓은 화면의 모양만 고른다. 창을 640px보다 좁히면 셋 다 바텀시트가 되고, 입력하던 값은 남는다."),
  render: () => {
    const [open, setOpen] = useState<string | null>(null);
    const props = (name: string) => ({ open: open === name, onOpenChange: () => setOpen(null), title: "역할 수정" });
    const action = { label: "저장", onClick: () => setOpen(null) };
    const field = <Input variant="box" label="이름" labelOption="sustain" placeholder="역할 이름" />;
    return (
      <div className="flex gap-2">
        {["modal", "standard-modal", "drawer"].map((name) => <Button key={name} size="small" onClick={() => setOpen(name)}>{name}</Button>)}
        <ResponsiveOverlay {...props("modal")}><div className="p-4">{field}</div></ResponsiveOverlay>
        <ResponsiveOverlay variant="standard-modal" {...props("standard-modal")} primaryAction={action}>{field}</ResponsiveOverlay>
        <ResponsiveOverlay variant="drawer" {...props("drawer")} padding="medium">{field}</ResponsiveOverlay>
      </div>
    );
  },
};

export const 모바일: Story = { globals: mobile, parameters: story("같은 코드를 모바일 폭에서 본 모습."), render: 세_가지_모양.render };

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
