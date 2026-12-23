import { ChatMessage, ChatMessageList } from "@thewrong/ui/chat";

/** A conversation */
export default function Example() {
  return (
    <ChatMessageList>
      <ChatMessage author="Maya">Make the button bigger?</ChatMessage>
      <ChatMessage side="sent" status="Read">Go for it</ChatMessage>
    </ChatMessageList>
  );
}
