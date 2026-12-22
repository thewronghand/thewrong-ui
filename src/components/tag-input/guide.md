---
title: TagInput
category: 폼
summary: 글자를 쳐서 태그 여러 개를 만드는 입력칸
---

- 정해진 목록에서만 고르면 `MultiSelect`를 쓴다.
- Enter, 쉼표, 포커스 이탈로 넣고 빈 칸의 Backspace로 마지막 태그를 지운다.
- `validate`나 `maxTags`에 걸린 글자는 입력칸에 남는다. 이유는 `onReject`를 받아 화면에 알린다.
