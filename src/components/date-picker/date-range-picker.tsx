import { isBefore } from "date-fns";
import { useState, type RefObject } from "react";

import { useMessages } from "@/locale/context";
import { Calendar } from "./Calendar";
import { createDateRules, formatDate, parseDate, type DateLimits } from "./calendar-date";
import { extendRange } from "./extend-range";
import { Picker, type PickerProps } from "./Picker";
import { PickerActions } from "./picker-parts";

export interface DateRange {
  from: string | null;
  to: string | null;
}

export interface DateRangePickerProps extends PickerProps, DateLimits {
  /** 고른 기간(yyyy-MM-dd). 생략하면 미선택. */
  value?: DateRange;
  /** 적용을 누르면 새 기간으로 호출한다. 하루만 골랐으면 시작과 끝이 같다. */
  onValueChange?: (value: DateRange) => void;
}

/**
 * 버튼을 눌러 달력에서 시작하는 날과 끝나는 날을 고른다. 넓은 화면에서는 두 달을 나란히, 모바일에서는 바텀시트에 한 달을 보인다.
 *
 * `isDateDisabled`는 시작과 끝으로 고르는 것만 막는다. 기간 사이에 낀 날까지 막아야 하면 `onValueChange`에서 확인한다.
 */
export function DateRangePicker({ value, onValueChange, min, max, isDateDisabled, ...props }: DateRangePickerProps) {
  const messages = useMessages();
  return (
    <Picker
      {...props}
      title={messages.chooseDates}
      content={({ close, apply, isMobile, initialFocusRef }) => (
        <DateRangeBody
          value={value}
          limits={{ min, max, isDateDisabled }}
          monthCount={isMobile ? 1 : 2}
          initialFocusRef={initialFocusRef}
          onClose={close}
          onApply={(range) => apply(() => onValueChange?.(range))}
        />
      )}
    />
  );
}

interface DateRangeBodyProps {
  value?: DateRange;
  limits: DateLimits;
  monthCount: 1 | 2;
  initialFocusRef: RefObject<HTMLButtonElement | null>;
  onApply: (range: DateRange) => void;
  onClose: () => void;
}

function DateRangeBody({ value, limits, monthCount, initialFocusRef, onApply, onClose }: DateRangeBodyProps) {
  const rules = createDateRules(limits);
  const [[from, to], setRange] = useState(() => [parseDate(value?.from), parseDate(value?.to)]);
  const end = to ?? from;
  return (
    <>
      <Calendar
        monthCount={monthCount}
        from={from}
        to={to}
        rules={rules}
        onSelect={(day) => setRange(extendRange(from, to, day, isBefore))}
        initialFocusRef={initialFocusRef}
      />
      <PickerActions
        onClose={onClose}
        disabled={[from, end].some((day) => day && rules.isDisabled(day))}
        onApply={() => (from && end ? onApply({ from: formatDate(from), to: formatDate(end) }) : onClose())}
      />
    </>
  );
}
