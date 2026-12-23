import { ChatComposer, ChatMessage, ChatMessageList } from "@thewrong/ui/chat";
import { useState } from "react";

/** Sending messages */
export default function Example() {
  const [sent, setSent] = useState(["Tomorrow at 10?"]);
  return (
    <div>
      <ChatMessageList style={{ height: 220 }}>
        <ChatMessage author="Maya">Let's pick a time to meet.</ChatMessage>
        {sent.map((text, index) => <ChatMessage key={index} side="sent">{text}</ChatMessage>)}
      </ChatMessageList>
      <ChatComposer placeholder="Message" onSend={(text) => setSent([...sent, text])} />
    </div>
  );
}
