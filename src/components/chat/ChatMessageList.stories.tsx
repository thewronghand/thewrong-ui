import type { Meta, StoryObj } from "@storybook/react";
import { Paperclip } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/avatar";
import { IconButton } from "@/components/icon-button";
import { ChatComposer } from "./ChatComposer";
import { ChatMessage } from "./ChatMessage";
import { ChatMessageList } from "./ChatMessageList";
import BasicExample from "./examples/basic";
import ComposerExample from "./examples/composer";

/** 대화 화면. `ChatMessageList`에 `ChatMessage`를 쌓고 아래에 `ChatComposer`를 둔다. */
const meta: Meta<typeof ChatMessageList> = {
  title: "Components/Chat",
  component: ChatMessageList,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof ChatMessageList>;

const FRIEND = <Avatar size="small" name="김서연" />;

function Demo() {
  const [messages, setMessages] = useState(["네, 오후 3시에 봐요."]);
  return (
    <div className="flex h-[480px] max-w-lg flex-col gap-2 rounded-surface border border-border-subtle p-2">
      <ChatMessageList isTyping typingLabel="김서연 님이 입력 중">
        <ChatMessage side="system">2026년 12월 22일</ChatMessage>
        <ChatMessage author="김서연" avatar={FRIEND}>안녕하세요.</ChatMessage>
        <ChatMessage author="김서연" avatar={FRIEND} isContinued time="오전 10:02">오늘 회의 시간 괜찮으세요?</ChatMessage>
        {messages.map((message, index) => (
          <ChatMessage key={index} side="sent" author="나" isContinued={index > 0} time="오전 10:05" status="읽음">{message}</ChatMessage>
        ))}
      </ChatMessageList>
      <ChatComposer
        onSend={(text) => setMessages([...messages, text])}
        actions={<IconButton aria-label="파일 첨부" size="small"><Paperclip /></IconButton>}
      />
    </div>
  );
}

export const Default: Story = { render: () => <Demo /> };

/** 긴 답변은 `isPlain`으로 폭을 다 쓰고, 답변을 받는 동안 멈춤 버튼을 보인다. */
export const AI답변: Story = {
  render: () => (
    <div className="flex h-96 max-w-lg flex-col gap-2">
      <ChatMessageList>
        <ChatMessage side="sent" author="나">제주도 여행 일정을 짜 줘.</ChatMessage>
        <ChatMessage author="도우미" isPlain>{"첫째 날은 동쪽, 둘째 날은 서쪽을 권합니다.\n\n1일 차: 성산일출봉, 섭지코지\n2일 차: 협재해변, 오설록"}</ChatMessage>
      </ChatMessageList>
      <ChatComposer onSend={() => {}} isResponding onStop={() => {}} />
    </div>
  ),
};

// 소개 사이트와 함께 쓰는 예제다. 내용은 examples/에서 고친다.
export const 예제: StoryObj = { parameters: { layout: "padded" }, render: () => <BasicExample /> };
export const 예제_composer: StoryObj = { parameters: { layout: "padded" }, render: () => <ComposerExample /> };
