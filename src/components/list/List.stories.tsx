import type { Meta, StoryObj } from "@storybook/react";
import { ChevronRight, FileText } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { Badge } from "@/components/badge";
import { List, ListItem } from "./List";
import BasicExample from "./examples/basic";
import InteractiveExample from "./examples/interactive";

/** 같은 모양의 항목을 세로로 늘어놓는다. 열이 여러 개면 `Table`이 낫다. */
const meta: Meta<typeof List> = {
  title: "Components/List",
  component: List,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof List>;

export const Default: Story = {
  render: () => (
    <div className="max-w-md">
      <List isDivided>
        <ListItem leading={<Avatar name="홍길동" />} description="hong@example.com" trailing={<Badge size="small" variant="weak">관리자</Badge>}>홍길동</ListItem>
        <ListItem leading={<Avatar name="김서연" />} description="kim@example.com">김서연</ListItem>
      </List>
    </div>
  ),
};

export const 누르는항목: Story = {
  render: () => (
    <div className="max-w-md">
      <List size="small">
        <ListItem leading={<FileText />} trailing={<ChevronRight />} href="#a">링크 항목</ListItem>
        <ListItem leading={<FileText />} onClick={() => {}} isSelected>고른 항목</ListItem>
        <ListItem leading={<FileText />} onClick={() => {}} disabled>비활성 항목</ListItem>
      </List>
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
export const 예제_interactive: StoryObj = { parameters: { layout: "padded" }, render: () => <InteractiveExample /> };
