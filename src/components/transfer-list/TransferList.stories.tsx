import type { Meta, StoryObj } from "@storybook/react";
import { TransferList } from "./TransferList";
import BasicExample from "./examples/basic";

/** 두 목록 사이에서 항목을 옮겨 고른다. */
const meta: Meta<typeof TransferList> = {
  title: "Components/TransferList",
  component: TransferList,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof TransferList>;

const MEMBERS = ["홍길동", "김서연", "박민수", "최유리", "이준호", "정하늘", "강바다", "윤별"].map((name) => ({ value: name, label: name, disabled: name === "이준호" }));

export const Default: Story = { args: { "aria-label": "멤버 배정", options: MEMBERS, defaultValue: ["김서연"], targetLabel: "배정됨" } };
export const 검색: Story = { args: { "aria-label": "멤버 배정", options: MEMBERS, defaultValue: ["김서연"], searchable: true } };
export const 비활성: Story = { args: { "aria-label": "멤버 배정", options: MEMBERS, defaultValue: ["김서연"], disabled: true } };

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
