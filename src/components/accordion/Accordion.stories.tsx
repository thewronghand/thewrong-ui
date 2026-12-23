import type { Meta, StoryObj } from "@storybook/react";
import { Accordion } from "./Accordion";
import BasicExample from "./examples/basic";

/** 제목을 눌러 내용을 펼치는 묶음. 하나만 접고 펼치면 `Collapsible`을 쓴다. */
const meta: Meta<typeof Accordion> = {
  title: "Components/Accordion",
  component: Accordion,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Accordion>;

const ITEMS = [
  { value: "ship", title: "배송은 얼마나 걸리나요?", content: "보통 이틀 안에 도착합니다." },
  { value: "refund", title: "환불할 수 있나요?", content: "받은 날부터 7일 안에 신청할 수 있습니다." },
  { value: "gift", title: "선물 포장", content: "준비 중입니다.", disabled: true },
];

export const Default: Story = { args: { items: ITEMS, defaultValue: ["ship"] } };
export const 여러개펼치기: Story = { args: { items: ITEMS, mode: "multiple", defaultValue: ["ship", "refund"] } };

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
