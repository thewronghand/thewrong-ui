# 이름 규칙

모든 컴포넌트가 같은 이름을 쓴다.

| 뜻 | 이름 |
|---|---|
| 열림 상태 | `open`, `defaultOpen`, `onOpenChange(open)` |
| 값 | `value`, `defaultValue`, `onValueChange(value)` |
| 선택 여부 | `checked`, `defaultChecked`, `onCheckedChange(checked)` |
| 크기 | `size`: `mini`, `small`, `medium`, `large`, `xlarge` 중 지원하는 값 |
| 모양 | `variant`. 항상 기본값이 있다 |
| 네이티브와 같은 상태 | `disabled`, `required`, `readOnly`, `loading` |
| 그 밖의 상태 | `isX`, `hasX` |

- 네이티브 입력을 감싼 `Input`, `PasswordInput`, `Textarea`, `Checkbox`, `Switch`, `Radio.Item`의 `onChange`는 네이티브 이벤트를 받는다. 값만 필요하면 `Checkbox`와 `Switch`는 `onCheckedChange`, 나머지 입력칸은 `onValueChange`를 쓴다. `Radio.Item`에는 값만 받는 이름이 없다.
- `onClose`는 닫힐 때만 불린다. `onOpenChange`와 함께 주면 둘 다 불린다.

## 없앤 이름

0.18.0까지 함께 동작하던 이전 이름이다. 이제 받지 않으므로 새 이름으로 바꾼다.

| 없앤 이름 | 새 이름 | 컴포넌트 |
|---|---|---|
| `isOpen` | `open` | `Modal`, `StandardModal` |
| `onChange(value)` | `onValueChange(value)` | `Select`, `MultiSelect`, `DecimalInput`, `SegmentedControl`, `SegmentedCodeInput` |
| `onChange(checked)` | `onCheckedChange(checked)` | `TableCheckbox` |
| `inputSize`, `selectSize`, `textareaSize` | `size` | `Input` 계열, `Select`, `MultiSelect`, `Textarea`, `EditableText` |
| `sm`, `md`, `lg` | `small`, `medium`, `large` | `LoadingSpinner`, `InlineSpinner`, `Spinner` |
