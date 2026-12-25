---
title: Button
category: 폼
summary: 저장·취소·삭제 같은 일반 버튼과 버튼 모양 링크
---

- 저장·취소·삭제 같은 일반 버튼에 쓴다. 모양을 직접 정하는 블록·손잡이·행에는 `UnstyledButton`을 쓴다.
- 폼을 제출하는 버튼에는 `type="submit"`을 준다. 생략하면 폼 안에서도 제출하지 않는다.
- 저장 중에는 `disabled`가 아니라 `loading`을 준다. 포커스를 유지한 채 중복 클릭을 막는다.
- 페이지 이동은 `as="a"`와 `href`로 쓴다.
- 문장 속 링크 모양은 `appearance="link"`이며 `size`와 `display`를 무시한다. 기본 `<button>`은 줄 끝에서 통째로 넘어가므로 짧게 쓴다.
- 결제·전송처럼 되돌릴 수 없는 작업에는 `clickThrottleMs`로 더블클릭을 막는다.
- 꺼진 이유는 `Tooltip`으로 감싸 알린다.
