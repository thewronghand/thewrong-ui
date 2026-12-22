---
title: Menu
category: 오버레이
summary: 버튼을 누르면 펼쳐지는 동작 목록. 체크 항목과 하위 메뉴 지원
---

- 동작이나 이동에 쓴다. 값을 고르면 `Select`, 자유로운 내용이면 `Popover`를 쓴다.
- `trigger`는 props와 ref를 버튼까지 넘기는 요소여야 한다. `Button`과 `IconButton`은 그대로 넣는다.
- `label`은 글자여야 한다. 첫 글자로 찾아갈 때 쓴다.
- 체크 항목은 눌러도 닫히지 않는다.
- 라우터 링크는 `renderLink={({ href, ...props }) => <Link to={href} {...props} />}`로 연결한다.
