<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# TableCheckbox

표의 행 선택용 체크박스. 일부 선택 상태 지원.

```tsx
import { TableCheckbox } from "@thewrong/ui/table-checkbox";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 직접 만든 표의 행 선택에 쓴다. `Table`은 이미 포함하고 있다.
- 보이는 글자가 없으므로 `ariaLabel`을 준다.

## TableCheckbox

테이블 전용 체크박스. 시각용 box를 label로 감싸 클릭/접근성을 확보하고, 드래그 선택 모드에선
pointerEventsNone로 부모가 마우스를 가로챌 수 있게 한다.
표면이 기본 배경과 다르면 focusOffsetClassName으로 띠 색을 지정한다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `checked` (필수) | `boolean` |  | 선택 여부. |
| `indeterminate` | `boolean` | `false` | 일부만 선택된 상태(전체선택 헤더용). true이면 가로선 아이콘 표시. |
| `disabled` | `boolean` | `false` | 누를 수 없게 한다. |
| `onCheckedChange` | `(checked: boolean) => void` |  | 누르면 새 선택 여부로 호출한다. |
| `pointerEventsNone` | `boolean` | `false` | 드래그 선택 등 부모가 클릭을 가로챌 때 hit-test를 비활성화한다. |
| `ariaLabel` | `string` |  | 접근성 이름(예: "전체 선택"). |
| `focusOffsetClassName` | `string` |  | 포커스 띠가 놓이는 배경에 맞는 ring-offset 색 클래스. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `onChange` — `onCheckedChange`를 쓴다. 인자는 같다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `table-checkbox` | `indeterminate` |
