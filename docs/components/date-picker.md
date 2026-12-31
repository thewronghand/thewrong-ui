<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# DatePicker

달력에서 날짜, 기간, 월을 고르는 피커.

```tsx
import { DateRangePicker, DatePicker, DatePickerBody, MonthPicker } from "@thewrong/ui/date-picker";
```

함께 설치할 패키지: `motion`, `@floating-ui/react`, `date-fns`

## 언제 어떻게 쓰나

- 하루는 `DatePicker`, 기간은 `DateRangePicker`, 월은 `MonthPicker`를 쓴다. 직접 입력도 받으려면 `DateInput`을 쓴다.
- `children`에는 `Button`이나 `<button>` 하나를 넣는다. 직접 만든 버튼이면 받은 props와 `ref`를 안쪽 버튼에 모두 넘겨야 열린다.
- 고를 수 있는 날은 `min`, `max`(yyyy-MM-dd)와 `isDateDisabled`로 정한다. `MonthPicker`는 `min`, `max`만 받는다.
- 기간 사이에 고를 수 없는 날이 끼는 것은 막지 않는다. 막아야 하면 `onValueChange`에서 확인한다.
- 날짜는 화살표로 하루나 한 주, Home·End로 주의 처음과 끝, PageUp·PageDown으로 달, Shift와 함께 누르면 해를 옮긴다. 가운데 제목을 누르면 월을 고른다.
- 월은 화살표로 한 달이나 네 달, Home·End로 1월과 12월, PageUp·PageDown으로 해를 옮긴다.
- 모바일에서는 바텀시트로 열린다. `Modal`, `Drawer`, `BottomSheet` 안에서는 popover로 열리며, `disableMobileSheet={false}`로 시트를 유지할 수 있다.

## DateRangePicker

버튼을 눌러 달력에서 시작하는 날과 끝나는 날을 고른다. 넓은 화면에서는 두 달을 나란히, 모바일에서는 바텀시트에 한 달을 보인다.

`isDateDisabled`는 시작과 끝으로 고르는 것만 막는다. 기간 사이에 낀 날까지 막아야 하면 `onValueChange`에서 확인한다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactElement` |  | 누르면 피커가 열리는 버튼 하나. `Button`이나 `<button>`처럼 받은 props와 ref를 실제 버튼에 넘기는 요소를 준다. 감싸는 요소 없이 이 버튼에 바로 열림 상태를 붙인다. |
| `value` | `DateRange` |  | 고른 기간(yyyy-MM-dd). 생략하면 미선택. |
| `onValueChange` | `(value: DateRange) => void` |  | 적용을 누르면 새 기간으로 호출한다. 하루만 골랐으면 시작과 끝이 같다. |
| `disabled` | `boolean` | `false` | 열지 못하게 한다. 버튼도 함께 비활성화한다. |
| `disableMobileSheet` | `boolean` |  | true면 모바일에서도 바텀시트 대신 popover로 연다. 생략하면 `Modal`, `Drawer`, `BottomSheet` 안에서만 popover로 열고, false면 그 안에서도 바텀시트로 연다. |
| `min` | `string` |  | 고를 수 있는 가장 이른 날(yyyy-MM-dd). |
| `max` | `string` |  | 고를 수 있는 가장 늦은 날(yyyy-MM-dd). |
| `isDateDisabled` | `(date: string) => boolean` |  | 고를 수 없는 날이면 true를 돌려준다. 날짜는 yyyy-MM-dd로 받는다. |

## DatePicker

버튼을 눌러 달력에서 하루를 고른다. 모바일에서는 바텀시트로 열린다.

```tsx
<DatePicker value={date} onValueChange={setDate} min="2026-01-01">
  <Button>{date || "날짜 선택"}</Button>
</DatePicker>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactElement` |  | 누르면 피커가 열리는 버튼 하나. `Button`이나 `<button>`처럼 받은 props와 ref를 실제 버튼에 넘기는 요소를 준다. 감싸는 요소 없이 이 버튼에 바로 열림 상태를 붙인다. |
| `value` | `string \| null` |  | 고른 날짜(yyyy-MM-dd). 빈 문자열이나 null이면 미선택. |
| `onValueChange` | `(value: string) => void` |  | 적용을 누르면 새 날짜(yyyy-MM-dd)로 호출한다. |
| `disabled` | `boolean` | `false` | 열지 못하게 한다. 버튼도 함께 비활성화한다. |
| `disableMobileSheet` | `boolean` |  | true면 모바일에서도 바텀시트 대신 popover로 연다. 생략하면 `Modal`, `Drawer`, `BottomSheet` 안에서만 popover로 열고, false면 그 안에서도 바텀시트로 연다. |
| `min` | `string` |  | 고를 수 있는 가장 이른 날(yyyy-MM-dd). |
| `max` | `string` |  | 고를 수 있는 가장 늦은 날(yyyy-MM-dd). |
| `isDateDisabled` | `(date: string) => boolean` |  | 고를 수 없는 날이면 true를 돌려준다. 날짜는 yyyy-MM-dd로 받는다. |

## DatePickerBody

`DatePicker`의 달력과 닫기·적용 버튼만 그린다. `ModalSubView`처럼 이미 열린 화면 안에 달력을 바로 넣을 때 쓴다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `onApply` (필수) | `(date: string) => void` |  | 적용을 누르면 날짜(yyyy-MM-dd)로 호출한다. |
| `onClose` (필수) | `() => void` |  | 닫기를 누르거나, 고르지 않고 적용을 누르면 호출한다. |
| `initialValue` | `string \| null` |  | 처음 선택된 날짜(yyyy-MM-dd). |
| `initialFocusRef` | `RefObject<HTMLButtonElement \| null>` |  | 열릴 때 포커스할 칸이 담긴다. `Modal`의 `initialFocus`에 함께 넘긴다. |
| `min` | `string` |  | 고를 수 있는 가장 이른 날(yyyy-MM-dd). |
| `max` | `string` |  | 고를 수 있는 가장 늦은 날(yyyy-MM-dd). |
| `isDateDisabled` | `(date: string) => boolean` |  | 고를 수 없는 날이면 true를 돌려준다. 날짜는 yyyy-MM-dd로 받는다. |

## MonthPicker

버튼을 눌러 한 달을 고른다. 고르면 바로 닫힌다. 모바일에서는 바텀시트로 열린다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactElement` |  | 누르면 피커가 열리는 버튼 하나. `Button`이나 `<button>`처럼 받은 props와 ref를 실제 버튼에 넘기는 요소를 준다. 감싸는 요소 없이 이 버튼에 바로 열림 상태를 붙인다. |
| `value` | `MonthValue` |  | 고른 월. 생략하면 미선택. |
| `onValueChange` | `(value: MonthValue) => void` |  | 월을 고르면 새 값으로 호출한다. |
| `disabled` | `boolean` | `false` | 열지 못하게 한다. 버튼도 함께 비활성화한다. |
| `disableMobileSheet` | `boolean` |  | true면 모바일에서도 바텀시트 대신 popover로 연다. 생략하면 `Modal`, `Drawer`, `BottomSheet` 안에서만 popover로 열고, false면 그 안에서도 바텀시트로 연다. |
| `min` | `MonthValue` |  | 고를 수 있는 가장 이른 월. |
| `max` | `MonthValue` |  | 고를 수 있는 가장 늦은 월. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `picker-panel` | `side:top \| right \| bottom \| left`, `closing` |
| `picker-navigation` |  |
| `picker-grid` | `turn:next \| previous`, `picked` |
| `picker-row` |  |
| `picker-day` | `selected`, `start`, `end`, `outside`, `between`, `current`, `disabled` |
| `picker-day-band` | `start`, `end` |
| `picker-day-marker` | `selected` |
| `picker-month` | `selected`, `start`, `end`, `current`, `between`, `disabled` |
| `picker-month-band` | `start`, `end` |
| `picker-month-marker` | `selected`, `current` |

## 타입

### DateRange

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `from` (필수) | `string \| null` |  |  |
| `to` (필수) | `string \| null` |  |  |

### MonthValue

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `year` (필수) | `number` |  |  |
| `month` (필수) | `number` |  |  |
