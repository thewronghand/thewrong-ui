---
title: SearchBox
category: 데이터
summary: 필드 배열로 만드는 목록 검색 영역
---

- 목록 위 검색 조건에 쓴다. `fields` 배열로 글자, 단일·다중 선택, 날짜와 기간을 섞는다.
- 값은 URL 쿼리에 그대로 넣을 수 있는 문자열이다. 읽을 때는 `parseSearchValues`와 `parseDateRangeValue`를 쓴다.
- 불러오는 동안 `isSubmitting`을 주면 검색 버튼이 막혀 같은 요청을 두 번 보내지 않는다.
