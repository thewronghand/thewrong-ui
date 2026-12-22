import { ChatComposer, ChatMessage, ChatMessageList } from "@thewrong/ui/chat";
import { useState } from "react";

/** 보내기 */
export default function Example() {
  const [sent, setSent] = useState(["내일 10시에 볼까요?"]);
  return (
    <div>
      <ChatMessageList style={{ height: 220 }}>
        <ChatMessage author="서연">회의 시간을 정해요.</ChatMessage>
        {sent.map((text, index) => <ChatMessage key={index} side="sent">{text}</ChatMessage>)}
      </ChatMessageList>
      <ChatComposer placeholder="메시지" onSend={(text) => setSent([...sent, text])} />
    </div>
  );
}
