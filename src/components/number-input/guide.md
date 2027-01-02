---
title: NumberInput
category: 폼
summary: 양옆 버튼으로 더하고 빼는 숫자 입력칸
---

- 수량이나 인원처럼 조금씩 바꾸는 값에 쓴다. 금액처럼 크게 바뀌면 `DecimalInput`을 쓴다.
- 양옆 버튼을 둘 폭이 없거나 음량처럼 직접 치는 일이 잦은 값은 `DecimalInput showStepButtons`로 칸 안에 위아래 버튼을 둔다.
- 값은 `number | null`이다. 비우면 `null`이 온다.
- 기본은 정수만 받는다. 소수는 `decimalPlaces`, 음수는 `allowNegative`로 켠다.
