<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# DatePicker

달력에서 날짜, 기간, 월을 고르는 피커.

```tsx
import { DateRangePicker, DatePicker, DatePickerBody, MonthPicker } from "@thewrong/ui/date-picker";
```

함께 설치할 패키지: `motion`, `@floating-ui/react`, `date-fns`

## 언제 어떻게 쓰나

- 하루는 `DatePicker`, 기간은 `DateRangePicker`, 월은 `MonthPicker`를 쓴다. 직접 입력도 받으려면 `DateInput`을 쓴다.
- `children`에 누를 버튼을 넣는다.
- 모바일에서는 시트로 열린다. `Modal`, `Drawer`, `BottomSheet` 안에서는 popover로 열리며, `disableMobileSheet={false}`로 시트를 유지할 수 있다.

## DateRangePicker

날짜 범위 선택 popover.

위치 계산은 floating-ui 위임 — autoUpdate가 스크롤/리사이즈 시 좌표 자동 갱신.
모바일에선 바텀시트로 풀스크린 전환(트리거 위치 계산 무시) + 단일 캘린더.
데스크탑은 두 달 가로 배치.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  | 트리거 (버튼/탭 등). asChild처럼 children을 클릭 가능한 요소로 받음 |
| `value` | `DateRange` |  | 선택된 기간(yyyy-MM-dd). 생략하면 미선택. |
| `onValueChange` | `(value: DateRange) => void` |  | 적용을 누르면 새 값으로 호출한다. |
| `disabled` | `boolean` |  | 트리거로 열지 못하게 한다. |
| `disableMobileSheet` | `boolean` |  | 이미 바텀시트 안에 있으면 모바일에서도 popover로 표시한다. Modal에서는 생략 시 자동 적용되며, false를 명시하면 시트를 유지한다. |

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `onApply` — `onValueChange`를 쓴다. 인자는 같다.

## DatePicker

단일 날짜 선택 popover.

위치 계산은 floating-ui 위임 — autoUpdate가 스크롤/리사이즈 시 좌표 자동 갱신.
모바일에선 바텀시트로 풀스크린 전환(트리거 위치 계산 무시).

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  | 트리거 — children 자체가 클릭 대상. |
| `value` | `string \| null` |  | yyyy-MM-dd. 빈 문자열/null이면 미선택. |
| `onValueChange` | `(value: string) => void` |  | 적용을 누르면 새 값으로 호출한다. |
| `disabled` | `boolean` |  | 트리거로 열지 못하게 한다. |
| `disableMobileSheet` | `boolean` |  | true면 모바일에서도 자체 바텀시트 대신 데스크톱과 동일한 popover로 표시. 호출부가 이미 바텀시트(예: SearchBox 모바일 시트) 안에 있어 시트 두 개가 겹치는 걸 피할 때 사용. 생략하면 Modal 안에서는 자동으로 popover를 쓰며, false를 명시하면 바텀시트를 유지한다. |

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `onApply` — `onValueChange`를 쓴다. 인자는 같다.

## DatePickerBody

DatePicker 본체(캘린더 + 닫기/적용 버튼)만 — 컨테이너(popover/시트) 없이.

SearchBox 바텀시트 안처럼 부모 컨테이너(ModalSubView 등)에 직접 캘린더만 마운트하고 싶을 때 쓴다.
일반 사용처는 `<DatePicker>`를 그대로 사용.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `onApply` (필수) | `(date: string) => void` |  | 적용을 누르면 날짜(yyyy-MM-dd)로 호출한다. |
| `onClose` (필수) | `() => void` |  | 취소를 누르면 호출한다. |
| `initialValue` | `string \| null` |  | 처음 선택된 날짜(yyyy-MM-dd). |

## MonthPicker

월(YYYY.MM) 선택 popover.

위치 계산은 floating-ui 위임 — autoUpdate가 스크롤/리사이즈 시 좌표 자동 갱신.
모바일에선 바텀시트로 풀스크린 전환(disableMobileSheet면 popover 유지).

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  | 트리거 요소. children에 클릭 가능한 노드를 넘긴다. |
| `value` | `MonthValue` |  | 선택된 월. 생략하면 미선택. |
| `onValueChange` | `(value: MonthValue) => void` |  | 월을 고르면 새 값으로 호출한다. |
| `disabled` | `boolean` |  | 트리거로 열지 못하게 한다. |
| `disableMobileSheet` | `boolean` |  | true면 모바일에서도 바텀시트 대신 popover로 뜬다. 이미 바텀시트(SearchBox 필터 등) 안에 있을 때 시트가 겹치는 걸 막는다. 생략하면 Modal 안에서는 자동으로 popover를 쓰며, false를 명시하면 바텀시트를 유지한다. |

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `onChange` — `onValueChange`를 쓴다. 인자는 같다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `picker-panel` | `sheet` |
| `picker-backdrop` |  |
| `picker-navigation` |  |
| `picker-day` | `selected`, `outside`, `between` |
| `picker-day-marker` |  |
| `picker-month` | `selected`, `current`, `between` |
| `picker-cancel` |  |
| `picker-apply` |  |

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
