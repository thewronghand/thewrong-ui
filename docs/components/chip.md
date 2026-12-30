<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Chip

고르거나 지울 수 있는 짧은 항목.

```tsx
import { Chip } from "@thewrong/ui/chip";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 상태만 보이면 `Badge`를 쓴다.
- 입력해서 만드는 태그는 `TagInput`이 `Chip`까지 그린다.
- 하나만 고르는 필터는 `SegmentedControl`이나 `Radio`가 낫다.

## Chip

태그·필터·고른 값을 나타내는 작은 조각.

- 읽기만 하는 상태 표시는 `Badge`를 쓴다. 칩은 지우거나 고를 수 있는 것에 쓴다.
- 고르기와 제거는 버튼 두 개로 나뉜다. 칩 전체를 눌러 지우게 만들지 않는다.
- 긴 글자는 `className="max-w-40"`처럼 폭을 주면 말줄임된다.

```tsx
<Chip onRemove={() => removeTag("react")}>react</Chip>
<Chip selected={isOn} onSelectedChange={setIsOn}>진행 중</Chip>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  | 칩 글자. |
| `color` | `"neutral" \| "primary" \| "success" \| "warning" \| "error" \| "info"` | `"neutral"` |  |
| `size` | `"mini" \| "small" \| "medium"` | `"small"` |  |
| `leadingIcon` | `ReactNode` |  | 글자 앞 아이콘이나 작은 이미지. |
| `selected` | `boolean` |  | 지정하면 고를 수 있는 필터 칩이 된다(제어). |
| `onSelectedChange` | `(selected: boolean) => void` |  | 칩을 누를 때 바뀔 선택 상태를 전달한다. |
| `onRemove` | `() => void` |  | 지정하면 제거 버튼을 보인다. |
| `removeLabel` | `string` | `"Remove {글자}"` | 제거 버튼의 이름. children이 글자가 아니면 직접 준다. |
| `disabled` | `boolean` | `false` |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `chip` | `color:neutral \| primary \| success \| warning \| error \| info`, `size:mini \| small \| medium`, `selectable`, `selected`, `disabled`, `new` |
| `chip-remove` |  |
