---
title: Field
category: 폼
summary: 라벨과 입력, 오류 메시지를 묶는 폼 필드
---

- 안에 둔 첫 컨트롤과 라벨을 자동으로 잇는다. `id`와 `htmlFor`를 줄 필요가 없다.
- 자동으로 이어지는 컨트롤: `Input`, `PasswordInput`, `DecimalInput`, `Textarea`, `Select`, `MultiSelect`, `DateInput`, `TimeInput`, `SegmentedCodeInput`.
- 네이티브 `<input>`이나 직접 만든 컨트롤에는 `htmlFor`와 `id`를 준다.
- `FieldMessage`를 안에 두면 컨트롤의 설명으로 연결된다. 오류일 때는 컨트롤에도 `hasError`를 준다.

```tsx
<Field label="이메일" required>
  <Input value={email} onValueChange={setEmail} hasError={Boolean(error)} required />
  <FieldMessage animated className="text-xs text-fg-danger">{error}</FieldMessage>
</Field>
```
