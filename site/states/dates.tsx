import { Button } from "@thewrong/ui/button";
import { DateInput } from "@thewrong/ui/date-input";
import { DatePicker, DatePickerBody, DateRangePicker, MonthPicker } from "@thewrong/ui/date-picker";
import { MonthRangePicker } from "@thewrong/ui/month-range-picker";
import { TimeInput, TimePicker } from "@thewrong/ui/time-picker";
import type { ComponentProps } from "react";

import { OFF_ON, sheet, type Sheet } from "./define";
import { idle, REASON } from "./parts";

const button = <Button size="small" variant="tertiary">Open</Button>;
const MOBILE = { disableMobileSheet: REASON.mobile };
/** 오늘이 언제든 같은 달이 열리게 고른 날. 비활성인 날은 `min`과 `max` 밖이다. */
const [DAY, FIRST, LAST] = ["2026-12-17", "2026-12-05", "2026-12-27"];
const ONE_MONTH = { year: 2026, month: 6 };
const EARLY = { year: 2026, month: 3 };
const LATE = { year: 2026, month: 10 };

export const dates: Sheet[] = [
  sheet<ComponentProps<typeof DateInput>>({
    name: "DateInput",
    states: { "~value": { filled: { value: DAY }, empty: { value: "" } }, hasError: OFF_ON, readOnly: OFF_ON, disabled: OFF_ON },
    alone: { size: ["small", "mini"], "~label": { none: {}, label: { label: "Due" } } },
    skipped: { ...MOBILE, checked: REASON.notCheckbox, required: "검증만 하고 표시는 Field가 그린다" },
    opens: { by: "click", axes: [] },
    width: 150,
    draw: ({ value = DAY, ...props }) => <DateInput aria-label="Due date" value={value} min={FIRST} max={LAST} onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof DatePicker>>({
    name: "DatePicker",
    states: { disabled: OFF_ON },
    looks: { "~value": { chosen: { value: DAY }, none: { value: null }, "with limits": { value: DAY, min: FIRST, max: LAST } } },
    skipped: MOBILE,
    opens: { by: "click", axes: ["~value"] },
    draw: ({ value = null, ...props }) => <DatePicker value={value} onValueChange={idle} {...props}>{button}</DatePicker>,
  }),
  sheet<ComponentProps<typeof DatePickerBody>>({
    name: "DatePickerBody",
    isTopAligned: true,
    looks: { "~value": { chosen: {}, "with limits": { min: FIRST, max: LAST } } },
    width: 300,
    draw: (props) => <DatePickerBody initialValue={DAY} onApply={idle} onClose={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof DateRangePicker>>({
    name: "DateRangePicker",
    states: { disabled: OFF_ON },
    looks: {
      "~value": {
        chosen: { value: { from: "2026-12-08", to: DAY } },
        none: { value: { from: null, to: null } },
        "one day": { value: { from: DAY, to: DAY } },
        "across months": { value: { from: "2026-12-24", to: "2027-01-08" } },
        "with limits": { value: { from: "2026-12-08", to: DAY }, min: FIRST, max: LAST },
      },
    },
    skipped: MOBILE,
    opens: { by: "click", axes: ["~value"] },
    draw: ({ value = { from: null, to: null }, ...props }) => <DateRangePicker value={value} onValueChange={idle} {...props}>{button}</DateRangePicker>,
  }),
  sheet<ComponentProps<typeof MonthPicker>>({
    name: "MonthPicker",
    states: { disabled: OFF_ON },
    looks: { "~limits": { none: {}, "with limits": { min: EARLY, max: LATE } } },
    skipped: MOBILE,
    opens: { by: "click", axes: ["~limits"] },
    draw: (props) => <MonthPicker value={ONE_MONTH} onValueChange={idle} {...props}>{button}</MonthPicker>,
  }),
  sheet<ComponentProps<typeof MonthRangePicker>>({
    name: "MonthRangePicker",
    states: { disabled: OFF_ON },
    looks: {
      "~value": {
        chosen: { value: { from: { year: 2026, month: 4 }, to: { year: 2026, month: 8 } } },
        none: { value: { from: null, to: null } },
        "one month": { value: { from: ONE_MONTH, to: ONE_MONTH } },
        "with limits": { value: { from: { year: 2026, month: 4 }, to: { year: 2026, month: 8 } }, min: EARLY, max: LATE },
      },
    },
    skipped: MOBILE,
    opens: { by: "click", axes: ["~value"] },
    draw: ({ value = { from: null, to: null }, ...props }) => <MonthRangePicker value={value} onValueChange={idle} {...props}>{button}</MonthRangePicker>,
  }),
  sheet<ComponentProps<typeof TimeInput>>({
    name: "TimeInput",
    states: { "~value": { filled: { value: "14:30" }, empty: { value: "" } }, "~error": { none: {}, error: { "aria-invalid": true } }, readOnly: OFF_ON, disabled: OFF_ON },
    alone: { size: ["medium", "small"], "~precision": { minute: { precision: "minute" }, second: { precision: "second", value: "14:30:20" } } },
    skipped: { ...MOBILE, "data-rhf-invalid": "aria-invalid와 모양이 같다" },
    opens: { by: "click", axes: ["~precision"] },
    width: 130,
    draw: ({ value = "14:30", precision = "minute", ...props }) => <TimeInput aria-label="Pickup" value={value} precision={precision} onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof TimePicker>>({
    name: "TimePicker",
    states: { disabled: OFF_ON },
    looks: { "~precision": { minute: { precision: "minute", value: "14:30" }, second: { precision: "second", value: "14:30:20" } } },
    skipped: MOBILE,
    opens: { by: "click", axes: ["~precision"] },
    draw: ({ value = "14:30", precision = "minute", ...props }) => <TimePicker value={value} precision={precision} onValueChange={idle} {...props}>{button}</TimePicker>,
  }),
];
