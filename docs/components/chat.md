<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Chat

메시지 목록, 말풍선, 입력칸으로 이루어진 대화 화면.

```tsx
import { ChatMessage, ChatMessageList, ChatComposer } from "@thewrong/ui/chat";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 높이가 정해진 세로 flex 안에 `ChatMessageList`와 `ChatComposer`를 차례로 둔다. 높이가 없으면 맨 아래 따라가기가 동작하지 않는다.
- 같은 사람이 이어 보낸 메시지에는 `isContinued`를 준다.
- AI 답변은 `isPlain`으로 폭을 다 쓰고, 받는 동안 `isResponding`과 `onStop`으로 멈춤 버튼을 보인다. 마크다운 변환은 호출부가 한다.
- 메시지를 모두 그린다. 아주 긴 대화는 이전 내용을 나눠 불러온다.

## ChatMessage

대화의 메시지 하나. `ChatMessageList` 안에 넣는다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  | 말풍선 내용. |
| `side` | `"sent" \| "received" \| "system"` | `"received"` | 누가 보냈는지. sent는 나(오른쪽), received는 상대(왼쪽), system은 가운데 안내다. |
| `author` | `string` |  | 보낸 사람 이름. sent에서는 화면에 숨기고 스크린리더에만 읽힌다. |
| `avatar` | `ReactNode` |  | 왼쪽에 보일 `Avatar`. |
| `time` | `ReactNode` |  | 시각 글자. |
| `status` | `ReactNode` |  | 말풍선 아래 상태. "읽음", "보내지 못했습니다" 등. |
| `actions` | `ReactNode` |  | 말풍선 아래 동작. |
| `isContinued` | `boolean` | `false` | 바로 앞 메시지와 같은 사람이면 이름과 아바타를 숨기고 간격을 좁힌다. |
| `isPlain` | `boolean` | `false` | 긴 답변처럼 말풍선 없이 폭을 다 쓴다. received에서만 쓴다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## ChatMessageList

메시지가 쌓이는 스크롤 영역. 높이는 부모가 정한다.

- 맨 아래를 보고 있으면 새 메시지와 길어지는 답변을 따라 내려간다. 위로 올려 읽는 중에는 움직이지 않고 아래로 가는 버튼을 보인다.
- 새 메시지는 `role="log"`로 스크린리더에 읽힌다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  | `ChatMessage`들. 오래된 것부터. |
| `isTyping` | `boolean` | `false` | 상대가 입력 중임을 맨 아래에 알린다. |
| `typingLabel` | `string` | `"Typing"` |  |
| `aria-label` | `string` | `"Conversation"` | Defines a string value that labels the current element. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## ChatComposer

메시지를 쓰고 보내는 입력칸. 글이 길어지면 200px까지 늘어난 뒤 안에서 스크롤한다.

- Enter로 보내고 Shift+Enter로 줄을 바꾼다. 한글 조합 중의 Enter로는 보내지 않는다.
- 터치 기기에서는 Enter가 줄바꿈이고 버튼으로 보낸다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `onSend` (필수) | `(text: string) => void` |  | 보내기. 앞뒤 공백을 뺀 글을 받는다. 비제어면 보낸 뒤 입력칸을 비운다. |
| `value` | `string` |  | 치고 있는 글(제어). |
| `defaultValue` | `string` | `""` |  |
| `onValueChange` | `(value: string) => void` |  |  |
| `isResponding` | `boolean` | `false` | 답변을 받는 중. 보내기 대신 멈춤 버튼을 보이고 Enter로 보내지 않는다. 글은 계속 칠 수 있다. |
| `onStop` | `() => void` |  | 멈춤 버튼을 누르면 부른다. |
| `isEmptyAllowed` | `boolean` | `false` | 글 없이도 보낼 수 있다. 첨부 파일만 보낼 때 켠다. |
| `attachments` | `ReactNode` |  | 입력칸 위. 첨부 목록 등. |
| `actions` | `ReactNode` |  | 왼쪽 아래 버튼들. 첨부 버튼 등. |
| `aria-label` | `string` | `"Message"` | Defines a string value that labels the current element. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `chat-composer` | `disabled` |
| `chat-message` | `side:sent \| received \| system`, `new` |
| `chat-bubble` | `side:sent \| received`, `plain` |
| `chat-message-list` |  |
| `chat-typing` |  |
| `chat-scroll-button` |  |
