---
title: Drawer
category: 오버레이
summary: 오른쪽에서 나오는 패널
---

- 목록을 보면서 상세를 여는 화면에 쓴다. 짧은 확인이나 폼에는 `Modal`을 쓴다.
- 모바일에서도 오른쪽에서 나온다. 바텀시트로 바꾸려면 `ResponsiveOverlay`에 `variant="drawer"`를 준다.
- 본문에는 기본 여백이 없다. 목록이나 표를 끝까지 채울 때는 그대로 쓰고, 글이나 폼을 넣을 때는 `padding="medium"`을 준다. 머리글과 같은 자리에 맞춰진다.
- 더 깊은 화면은 `subView`에 `ModalSubView`를 넣는다.
- 열림 상태와 포커스 규칙은 `Modal`과 같다.
