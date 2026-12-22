---
title: ActionToast
category: 오버레이
summary: 사용자의 결정을 받는 토스트. 함수로 호출
---

- 삭제 확인처럼 짧은 결정에 쓴다. 모달 위에서도 뜨며 한 번에 하나만 보인다.
- 앱 루트에 `ToastProvider`가 있어야 한다.
- 안에 `Select`, `Popover`, `DatePicker` 같은 떠 있는 패널을 넣지 않는다. 시트 아래로 깔린다.
