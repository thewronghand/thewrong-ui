---
title: RangeSlider
category: 폼
summary: 손잡이 두 개로 구간을 고르는 슬라이더
---

- 값 하나면 `Slider`를 쓴다.
- 고른 값은 화면에 나타나지 않는다. 옆에 글자로 보인다.
- 서버 조회는 끄는 동안 계속 불리는 `onValueChange` 대신 `onValueCommit`에서 한다.
- 이름은 `aria-label`로 준다. 두 손잡이의 묶음이라 `Field`의 라벨과 이어지지 않는다.
