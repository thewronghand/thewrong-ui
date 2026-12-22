<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# CheckboxGroup

여러 개를 고르는 체크박스 묶음.

```tsx
import { CheckboxGroup } from "@thewrong/ui/checkbox-group";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 선택지가 많거나 자리가 좁으면 `MultiSelect`, 하나만 고르면 `Radio.Group`을 쓴다.
- 제목은 `label`로 준다. `fieldset`이라 `Field`로 감싸지 않는다.
- 오류는 `hasError`와 `help`를 함께 준다.

## CheckboxGroup

여러 개를 고르는 체크박스 묶음. 선택지가 화면에 다 보여야 할 때 쓴다.

- 선택지가 많거나 자리가 좁으면 `MultiSelect`, 하나만 고르면 `Radio.Group`을 쓴다.
- 비활성 항목은 "모두 고르기"로도 바뀌지 않는다.

```tsx
<CheckboxGroup label="알림 받을 곳" options={[{ value: "email", label: "이메일" }, { value: "sms", label: "문자" }]}
  value={channels} onValueChange={setChannels} selectAllLabel="전체" />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `options` (필수) | `readonly CheckboxGroupOption[]` |  |  |
| `value` | `string[]` |  | 고른 값 목록(제어). 순서는 options를 따른다. |
| `defaultValue` | `string[]` | `[]` |  |
| `onValueChange` | `(value: string[]) => void` |  |  |
| `label` | `ReactNode` |  | 묶음의 제목. 없으면 `aria-label`을 준다. |
| `selectAllLabel` | `ReactNode` |  | 지정하면 맨 위에 모두 고르는 칸을 둔다. 예: "전체 동의". |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` |  |
| `help` | `ReactNode` |  | 묶음 아래 도움말이나 오류. |
| `hasError` | `boolean` | `false` |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `checkbox-group` | `orientation:horizontal \| vertical` |
| `checkbox-group-label` |  |
| `checkbox-group-box` | `indeterminate`, `invalid` |

## 타입

### CheckboxGroupOption

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `string` |  |  |
| `label` (필수) | `ReactNode` |  |  |
| `description` | `ReactNode` |  | 라벨 아래 설명. |
| `disabled` | `boolean` |  |  |
