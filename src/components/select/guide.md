---
title: Select
category: 폼
summary: 단일 선택 Select와 다중 선택 MultiSelect. 검색과 서버 검색 지원
---

- 하나를 고르면 `Select`, 여러 개를 고르면 `MultiSelect`를 쓴다. 선택지가 두세 개면 `SegmentedControl`이나 `Radio`가 낫다.
- 입력해서 거르려면 `searchable`을 켠다. `onSearchChange`를 주면 클라이언트 필터가 꺼지고 호출부가 `options`를 갱신한다.
- 서버 검색이나 무한 스크롤에서는 고른 옵션을 `options` 맨 앞에 남겨 둔다. 없으면 열고 바로 Enter를 누를 때 값이 바뀌고, 맨 뒤에 두면 다음 쪽이 이어질 때 자리가 밀린다.
- `MultiSelect`의 서버 검색은 한 번 받은 옵션을 기억한다. 고른 값이 `options`에서 빠져도 값과 이름이 남고, 값은 고른 순서대로다. `options`로 받은 적이 없는 값은 지키지만 이름이 보이지 않으므로, 처음부터 고른 값의 옵션도 `options`에 넣는다.
- 비울 수 없는 칸이면 `clearable`을 켜지 않는다. X도 없고 Backspace와 Delete로도 지워지지 않는다.
- 바깥 폭은 `containerProps={{ className: "w-40" }}`로 정한다. 폭이 내용에 꼭 맞춰지는 자리(늘어나지 않는 flex 칸 등)에서는 `MultiSelect`가 개수 글보다 긴 이름을 개수로 보인다. 이름을 보이려면 폭을 정한다.
- 접근성 이름은 `aria-labelledby`, `aria-label`, `label` 순으로 쓴다. 보이는 라벨이 있으면 이름에 그 글자를 포함한다.
- 옵션의 `action`과 `status`는 `Select`만 그린다.
- `labelMode="floating"`은 box 모양에서만 쓴다. 이때 `className`은 트리거가 아니라 바깥 틀에 붙는다.
