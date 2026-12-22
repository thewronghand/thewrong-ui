# 이름 규칙

모든 컴포넌트가 같은 이름을 쓴다.

| 뜻 | 이름 |
|---|---|
| 열림 상태 | `open`, `defaultOpen`, `onOpenChange(open)` |
| 값 | `value`, `defaultValue`, `onValueChange(value)` |
| 선택 여부 | `checked`, `defaultChecked`, `onCheckedChange(checked)` |
| 크기 | `size`: `mini`, `small`, `medium`, `large` 중 지원하는 값 |
| 모양 | `variant`. 항상 기본값이 있다 |
| 네이티브와 같은 상태 | `disabled`, `required`, `readOnly`, `loading` |
| 그 밖의 상태 | `isX`, `hasX` |

- `onChange`는 `Input`과 `Textarea`에서만 네이티브 이벤트를 받는다. 값만 필요하면 `onValueChange`를 쓴다.
- `onClose`는 닫힐 때만 불린다. `onOpenChange`와 함께 주면 둘 다 불린다.

## 이전 이름

이전 이름도 그대로 동작하지만 새 코드에는 쓰지 않는다.

| 이전 | 새 이름 | 컴포넌트 |
|---|---|---|
| `isOpen` | `open` | `Modal`, `StandardModal` |
| `onChange(value)` | `onValueChange(value)` | `Select`, `MultiSelect`, `DecimalInput`, `DateInput`, `TimeInput`, `MonthPicker`, `SegmentedControl`, `SegmentedCodeInput` |
| `onApply(value)` | `onValueChange(value)` | `DatePicker`, `DateRangePicker`, `TimePicker`, `MonthRangePicker` |
| `onChange(checked)` | `onCheckedChange(checked)` | `TableCheckbox` |
| `inputSize`, `selectSize`, `textareaSize` | `size` | `Input` 계열, `Select`, `MultiSelect`, `Textarea`, `EditableText` |
| `sm`, `md`, `lg` | `small`, `medium`, `large` | `LoadingSpinner`, `InlineSpinner`, `Spinner` |
