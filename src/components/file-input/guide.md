---
title: FileInput
category: 폼
summary: 파일을 끌어다 놓거나 눌러서 고르는 영역
---

- 업로드는 하지 않는다. 받은 `File` 목록을 호출부가 올린다.
- 제한에 걸린 파일은 목록에 들어가지 않는다. `onReject`의 `reason`으로 이유를 알린다.
- `accept`와 `maxSize`는 편의를 위한 검사다. 서버에서도 검사한다.
