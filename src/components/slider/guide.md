---
title: Slider
category: 폼
summary: 범위 안의 숫자를 끌어서 고르는 입력
---

- 폭은 `className="w-32"`로 정한다.
- 범위 밖 값은 화면에서만 보정하며 콜백을 부르지 않는다.
- `snapPoints`와 `valueTooltip`은 가로 방향 LTR에서만 쓴다.
- 트랙과 손잡이의 모양은 테마의 `--slider-*` 토큰으로 바꾼다. [테마 만들기](theme.md)의 "슬라이더"에 목록이 있다.
