---
title: DatePicker
category: 날짜
summary: 달력에서 날짜, 기간, 월을 고르는 피커
---

- 하루는 `DatePicker`, 기간은 `DateRangePicker`, 월은 `MonthPicker`를 쓴다. 직접 입력도 받으려면 `DateInput`을 쓴다.
- `children`에 누를 버튼을 넣는다.
- 모바일에서는 시트로 열린다. `Modal`, `Drawer`, `BottomSheet` 안에서는 popover로 열리며, `disableMobileSheet={false}`로 시트를 유지할 수 있다.
