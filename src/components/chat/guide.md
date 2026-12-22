---
title: Chat
category: 데이터
summary: 메시지 목록, 말풍선, 입력칸으로 이루어진 대화 화면
---

- 높이가 정해진 세로 flex 안에 `ChatMessageList`와 `ChatComposer`를 차례로 둔다. 높이가 없으면 맨 아래 따라가기가 동작하지 않는다.
- 같은 사람이 이어 보낸 메시지에는 `isContinued`를 준다.
- AI 답변은 `isPlain`으로 폭을 다 쓰고, 받는 동안 `isResponding`과 `onStop`으로 멈춤 버튼을 보인다. 마크다운 변환은 호출부가 한다.
- 메시지를 모두 그린다. 아주 긴 대화는 이전 내용을 나눠 불러온다.
