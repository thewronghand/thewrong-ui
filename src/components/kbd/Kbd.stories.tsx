import type { Meta, StoryObj } from "@storybook/react";
import { Kbd } from "./Kbd";
import BasicExample from "./examples/basic";

/** 단축키 표시. `mod`는 Mac에서 ⌘, 그 밖에서 Ctrl로 보인다. */
const meta: Meta<typeof Kbd> = {
  title: "Components/Kbd",
  component: Kbd,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Kbd>;

export const Default: Story = { args: { keys: "mod+shift+k" } };

export const 여러키: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3 text-sm text-fg-default">
      <Kbd keys="mod+k" /><Kbd keys="alt+up" /><Kbd keys="Enter" /><Kbd keys="Escape" /><Kbd keys="?" size="mini" />
      <span>저장하려면 <Kbd keys="mod+s" size="mini" />를 누르세요.</span>
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
