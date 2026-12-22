---
title: Tabs
category: 내비게이션
summary: 가로 탭과 패널
---

- 같은 자리의 내용을 바꿀 때 쓴다. 값만 고르는 자리에는 `SegmentedControl`을 쓴다.
- 기본은 고른 패널만 마운트하므로 옮기면 입력 상태가 사라진다. 유지하려면 `keepMounted`를 켠다.
- `keepMounted`로 숨긴 폼 필드도 제출과 검증에 포함된다. 빼려면 필드를 비활성화한다.
- `value`가 켜진 항목에 없으면 첫 탭을 보이지만 `onValueChange`는 부르지 않는다. 부모가 값을 맞춘다.
