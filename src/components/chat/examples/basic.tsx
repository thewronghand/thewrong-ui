import { ChatMessage, ChatMessageList } from "@thewrong/ui/chat";

/** 주고받은 말 */
export default function Example() {
  return (
    <ChatMessageList>
      <ChatMessage author="서연">버튼을 키울까요?</ChatMessage>
      <ChatMessage side="sent" status="읽음">좋아요</ChatMessage>
    </ChatMessageList>
  );
}
