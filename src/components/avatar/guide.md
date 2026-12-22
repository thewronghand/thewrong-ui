---
title: Avatar
category: 표시
summary: 사람이나 팀의 그림과 겹쳐 놓는 묶음
---

- 사진이 없거나 못 불러오면 `name`에서 뽑은 글자를 보인다. 붙여 쓴 한글 이름은 성을 뺀 두 글자다.
- 팀이나 회사는 `shape="square"`로 구분한다. 이때는 앞 두 글자를 쓴다.
- 바로 옆에 이름이 글자로 있으면 `aria-hidden`을 준다. 같은 이름이 두 번 읽히지 않는다.
- 온라인 표시는 `indicator`에 `StatusDot`을 `aria-label`과 함께 넣는다.
