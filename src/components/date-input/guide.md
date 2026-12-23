---
title: DateInput
category: 날짜
summary: 직접 입력과 달력을 함께 쓰는 날짜 칸
---

- 폼 안의 날짜에 쓴다. 값은 `yyyy-MM-dd` 문자열이고 비우면 빈 문자열이다.
- `name`, `required`, `onBlur` 같은 입력 속성과 `ref`는 안쪽 `<input>`에 붙는다.
- `min`, `max`, `isDateDisabled`는 달력에서 고르는 것을 막는다. 직접 친 날짜는 그대로 `onValueChange`로 보내고 브라우저의 폼 검사에서 오류가 된다. 화면에 바로 알리려면 `hasError`를 준다.
