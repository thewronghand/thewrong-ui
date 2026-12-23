import type { Meta, StoryObj } from "@storybook/react";
import { Home } from "lucide-react";
import { Breadcrumbs } from "./Breadcrumbs";
import BasicExample from "./examples/basic";

/** 지금 화면까지의 경로. 마지막 항목이 현재 위치다. */
const meta: Meta<typeof Breadcrumbs> = {
  title: "Components/Breadcrumbs",
  component: Breadcrumbs,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Breadcrumbs>;

export const Default: Story = {
  args: { items: [{ label: "홈", href: "#", icon: <Home /> }, { label: "문서", href: "#docs" }, { label: "주간 보고" }] },
};

/** 가운데를 접고, 누르면 펼친다. */
export const 접기: Story = {
  args: {
    maxItems: 3,
    items: [{ label: "홈", href: "#" }, { label: "회사", href: "#1" }, { label: "디자인", href: "#2" }, { label: "2026년", href: "#3" }, { label: "아이콘 정리" }],
  },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
