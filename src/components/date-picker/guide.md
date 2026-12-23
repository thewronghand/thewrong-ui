---
title: DatePicker
category: 날짜
summary: 달력에서 날짜, 기간, 월을 고르는 피커
---

- 하루는 `DatePicker`, 기간은 `DateRangePicker`, 월은 `MonthPicker`를 쓴다. 직접 입력도 받으려면 `DateInput`을 쓴다.
- `children`에는 `Button`이나 `<button>` 하나를 넣는다. 직접 만든 버튼이면 받은 props와 `ref`를 안쪽 버튼에 모두 넘겨야 열린다.
- 고를 수 있는 날은 `min`, `max`(yyyy-MM-dd)와 `isDateDisabled`로 정한다. `MonthPicker`는 `min`, `max`만 받는다.
- 기간 사이에 고를 수 없는 날이 끼는 것은 막지 않는다. 막아야 하면 `onValueChange`에서 확인한다.
- 날짜는 화살표로 하루나 한 주, Home·End로 주의 처음과 끝, PageUp·PageDown으로 달, Shift와 함께 누르면 해를 옮긴다. 가운데 제목을 누르면 월을 고른다.
- 월은 화살표로 한 달이나 네 달, Home·End로 1월과 12월, PageUp·PageDown으로 해를 옮긴다.
- 모바일에서는 바텀시트로 열린다. `Modal`, `Drawer`, `BottomSheet` 안에서는 popover로 열리며, `disableMobileSheet={false}`로 시트를 유지할 수 있다.
