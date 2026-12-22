---
title: EditableText
category: 폼
summary: 누르면 입력칸으로 바뀌는 한 줄 글자. 제목·이름 수정에 사용
---

- 평소에는 읽고 가끔 고치는 제목·이름에 쓴다. 항상 고치는 칸에는 `Input`을 쓴다.
- Enter와 포커스 이탈은 확정, Escape는 취소다. 한글 조합 중에는 무시한다.
- `onCommit`이 Promise를 반환하면 끝날 때까지 기다린다. `false`를 반환하거나 reject하면 고친 글자를 둔 채 편집을 유지한다. 오류 안내는 호출부가 띄운다.
- 옆에 둔 취소 버튼은 `onMouseDown`에서 `preventDefault()`한다. 그러지 않으면 포커스가 먼저 떠나 확정된다.
- 글자와 입력칸의 폭이 다르면 닫힐 때 옆 버튼이 움직인다. 고정 폭 부모로 감싼다.
- 툴팁은 `<Tooltip content={editing ? null : "클릭하여 편집"}>`처럼 편집 중에 비운다.
