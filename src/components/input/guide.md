---
title: Input
category: 폼
summary: 한 줄 입력. 비밀번호는 PasswordInput, 숫자·금액은 DecimalInput
---

- 값은 `onValueChange(value)`로 받는다. 이벤트가 필요하면 네이티브 `onChange(event)`를 쓴다.
- 라벨은 `Field`로 붙이거나 `label`을 쓴다. 둘 다 `id` 없이 연결된다.
- `help`와 `hasError`는 `aria-describedby`와 `aria-invalid`로도 전달된다.
- 바깥 폭은 `containerProps={{ className: "w-40" }}`로 정한다.
- 전화번호·사업자번호·금액 서식은 `format={inputFormats.phoneNumber}`처럼 프리셋을 넘긴다. `businessNumber`와 `price`도 있다.
- 소수나 범위가 있는 숫자는 `DecimalInput`을 쓴다. 값은 문자열이며, 빈 값도 받으려면 `emitEmpty`를 켠다.
- `DecimalInput`에 `showStepButtons`를 켜면 칸 안에 값을 `step`만큼 올리고 내리는 위아래 버튼이 생긴다. 음량이나 비율처럼 숫자를 직접 치기도 하고 조금씩 맞추기도 하는 값에 쓴다. 버튼은 Tab 순서에 들지 않으며, 키보드로는 ↑·↓를 쓴다.
- `labelMode="floating"`은 box 모양에서만 쓴다. 떠오른 라벨이 필드 위로 약 7px 나오므로 `overflow-hidden` 부모 안에서는 위쪽 여백을 둔다.
