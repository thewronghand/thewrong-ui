import type { Meta, StoryObj } from "@storybook/react";
import { Inbox, SearchX } from "lucide-react";
import { Button } from "@/components/button";
import { EmptyState } from "./EmptyState";
import BasicExample from "./examples/basic";

/** 보일 것이 없는 자리. 왜 비었는지와 다음에 할 일을 알린다. */
const meta: Meta<typeof EmptyState> = {
  title: "Components/EmptyState",
  component: EmptyState,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof EmptyState>;

export const Default: Story = {
  args: { icon: <Inbox />, title: "아직 문서가 없습니다", description: "첫 문서를 만들어 시작하세요.", actions: <Button>문서 만들기</Button> },
};

export const 작게: Story = {
  args: { size: "small", icon: <SearchX />, title: "검색 결과가 없습니다", description: "다른 낱말로 찾아보세요." },
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
