import type { Meta, StoryObj } from "@storybook/react";
import { FileText, Image, Mic } from "lucide-react";
import { SpeedDial } from "./SpeedDial";
import BasicExample from "./examples/basic";

/** 화면 구석의 둥근 버튼에서 몇 가지 만들기 동작을 펼친다. */
const meta: Meta<typeof SpeedDial> = {
  title: "Components/SpeedDial",
  component: SpeedDial,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof SpeedDial>;

const ACTIONS = [
  { label: "문서 만들기", icon: <FileText />, onSelect: () => {} },
  { label: "이미지 올리기", icon: <Image />, onSelect: () => {} },
  { label: "음성 메모", icon: <Mic />, onSelect: () => {}, disabled: true },
];

export const Default: Story = {
  render: () => (
    <div className="flex h-72 items-end justify-end">
      <SpeedDial aria-label="새로 만들기" actions={ACTIONS} isFixed={false} defaultOpen />
    </div>
  ),
};

export const 화면에고정: Story = {
  parameters: { docs: { story: { inline: false, iframeHeight: 320 } } },
  render: () => <SpeedDial aria-label="새로 만들기" actions={ACTIONS} />,
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
