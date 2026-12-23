---
title: Icon
category: 표시
summary: 테마를 따르는 아이콘. 앱의 아이콘도 등록할 수 있다
---

- 글자 옆이나 버튼 안의 아이콘에 쓴다. 누르는 아이콘은 `IconButton` 안에 넣는다.
- 색은 글자색을 따른다. `className="text-icon-secondary"`처럼 바꾼다.
- 목록에 없는 아이콘은 `createIcon`으로 이름을 붙인다. 테마의 그림은 [테마 만들기](theme.md)의 "앱의 아이콘도 바꾸기"를 따라 넣는다.
- 이름을 화면에서 정하지 않으면 `createIcon`이 가볍다. `Icon`은 목록의 그림을 모두 불러온다.
