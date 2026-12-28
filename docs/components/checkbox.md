<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Checkbox

체크박스. 원형·선·투명 세 모양.

```tsx
import { Checkbox, CheckboxCircle, CheckboxLine, CheckboxLineTransparent } from "@thewrong/ui/checkbox";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- `Checkbox.Circle`, `Checkbox.Line`, `Checkbox.LineTransparent` 중에서 고른다.
- 실제 input이 보이는 상자를 덮는다. 상자 클릭을 부모 `onClick`으로 다시 처리하면 두 번 바뀐다.
- 표의 행 선택에는 `TableCheckbox`를 쓴다.

## Checkbox.Circle

`CheckboxCircle`라는 이름으로도 내보낸다.

Checkbox 컴포넌트

세 가지 변형을 제공합니다.
- Circle: 원형 스타일
- Line: 라인 스타일
- LineTransparent: 투명 라인 스타일

라벨이 없어도 박스 클릭으로 토글된다. 부모 onClick으로 이를 우회하던 경우
부모 처리와 input 변경이 함께 실행되어 이중 토글되지 않도록 우회 코드를 제거한다.

Checkbox.Circle 컴포넌트 — 원형 아이콘을 사용하는 체크박스

```tsx
<Checkbox.Circle size={24} checked={isChecked} />
<Checkbox.Line size={24} checked={isAgreed} />
<Checkbox.LineTransparent size={24} checked={isSelected} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `inputType` | `"checkbox" \| "radio"` | `'checkbox'` | input 태그의 `type` 속성을 결정해요. |
| `size` | `number` | `24` | Checkbox 컴포넌트의 크기를 결정해요. |
| `onCheckedChange` | `(checked: boolean) => void` |  | Checkbox 컴포넌트의 선택 상태가 바뀔 때 실행되는 함수예요. |
| `label` | `string` |  | Label 텍스트 |
| `baseColor` | `"primary" \| "secondary" \| "neutral"` | `'primary'` | Checkbox의 기본 색상 |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## Checkbox.Line

`CheckboxLine`라는 이름으로도 내보낸다.

Checkbox.Line 컴포넌트 — 라인 스타일의 체크박스

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `inputType` | `"checkbox" \| "radio"` | `'checkbox'` | input 태그의 `type` 속성을 결정해요. |
| `size` | `number` | `24` | Checkbox 컴포넌트의 크기를 결정해요. |
| `onCheckedChange` | `(checked: boolean) => void` |  | Checkbox 컴포넌트의 선택 상태가 바뀔 때 실행되는 함수예요. |
| `label` | `string` |  | Label 텍스트 |
| `baseColor` | `"primary" \| "secondary" \| "neutral"` | `'primary'` | Checkbox의 기본 색상 |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## Checkbox.LineTransparent

`CheckboxLineTransparent`라는 이름으로도 내보낸다.

Checkbox.LineTransparent 컴포넌트 — 투명한 라인 스타일의 체크박스

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `inputType` | `"checkbox" \| "radio"` | `'checkbox'` | input 태그의 `type` 속성을 결정해요. |
| `size` | `number` | `24` | Checkbox 컴포넌트의 크기를 결정해요. |
| `onCheckedChange` | `(checked: boolean) => void` |  | Checkbox 컴포넌트의 선택 상태가 바뀔 때 실행되는 함수예요. |
| `label` | `string` |  | Label 텍스트 |
| `baseColor` | `"primary" \| "secondary" \| "neutral"` | `'primary'` | Checkbox의 기본 색상 |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `checkbox` | `variant:circle \| line \| lineTransparent`, `color:primary \| secondary \| neutral` |
| `checkbox-label` |  |
