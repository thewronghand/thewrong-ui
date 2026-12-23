<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# MonthRangePicker

시작 월과 끝 월을 고르는 피커.

```tsx
import { MonthRangePicker } from "@thewrong/ui/month-range-picker";
```

함께 설치할 패키지: `motion`, `@floating-ui/react`, `date-fns`

## 언제 어떻게 쓰나

- 모바일에서는 한 해, 데스크톱에서는 두 해를 나란히 보인다.
- `min`, `max`로 고를 수 있는 월을 정한다. `children`에 넣는 버튼의 조건은 `DatePicker`와 같다.
- 화살표로 한 달이나 네 달, Home·End로 1월과 12월, PageUp·PageDown으로 해를 옮긴다.

## MonthRangePicker

버튼을 눌러 시작하는 월과 끝나는 월을 고른다. 넓은 화면에서는 두 해를 나란히, 모바일에서는 바텀시트에 한 해를 보인다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactElement` |  | 누르면 피커가 열리는 버튼 하나. `Button`이나 `<button>`처럼 받은 props와 ref를 실제 버튼에 넘기는 요소를 준다. 감싸는 요소 없이 이 버튼에 바로 열림 상태를 붙인다. |
| `value` | `MonthRange` |  | 고른 월 기간. 생략하면 미선택. |
| `onValueChange` | `(value: MonthRange) => void` |  | 적용을 누르면 새 기간으로 호출한다. 한 달만 골랐으면 시작과 끝이 같다. |
| `disabled` | `boolean` | `false` | 열지 못하게 한다. 버튼도 함께 비활성화한다. |
| `disableMobileSheet` | `boolean` |  | true면 모바일에서도 바텀시트 대신 popover로 연다. 생략하면 `Modal`, `Drawer`, `BottomSheet` 안에서만 popover로 열고, false면 그 안에서도 바텀시트로 연다. |
| `min` | `MonthValue` |  | 고를 수 있는 가장 이른 월. |
| `max` | `MonthValue` |  | 고를 수 있는 가장 늦은 월. |

## 타입

### MonthRange

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `from` (필수) | `MonthValue \| null` |  |  |
| `to` (필수) | `MonthValue \| null` |  |  |
