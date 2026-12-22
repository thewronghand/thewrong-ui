---
title: Stepper
category: 내비게이션
summary: 단계 표시와 단계별 콘텐츠 전환
---

- 단계 이동과 검증은 호출부가 한다. 상태는 `useStepper`로 관리할 수 있다.
- 여러 단계를 건너뛰려면 `useStepper`와 `Stepper` 양쪽에 `allowNonLinear`를 준다.
- 목록 이름은 `aria-label`이나 `aria-labelledby`로 정한다. 기본은 "진행 단계"다.
- 건너뛴 단계는 `steps[].skipped`로 표시한다.
