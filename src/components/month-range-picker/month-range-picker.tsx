import { useState, type RefObject } from "react";

import type { MonthValue } from "@/components/date-picker";
import { extendRange } from "@/components/date-picker/extend-range";
import { MonthGrid } from "@/components/date-picker/MonthGrid";
import { compareMonths, isMonthDisabled, type MonthLimits } from "@/components/date-picker/month-value";
import { Picker, type PickerProps } from "@/components/date-picker/Picker";
import { PickerActions } from "@/components/date-picker/picker-parts";
import { useMessages } from "@/locale/context";

export interface MonthRange {
  from: MonthValue | null;
  to: MonthValue | null;
}

export interface MonthRangePickerProps extends PickerProps, MonthLimits {
  /** 고른 월 기간. 생략하면 미선택. */
  value?: MonthRange;
  /** 적용을 누르면 새 기간으로 호출한다. 한 달만 골랐으면 시작과 끝이 같다. */
  onValueChange?: (value: MonthRange) => void;
}

/** 버튼을 눌러 시작하는 월과 끝나는 월을 고른다. 넓은 화면에서는 두 해를 나란히, 모바일에서는 바텀시트에 한 해를 보인다. */
export function MonthRangePicker({ value, onValueChange, min, max, ...props }: MonthRangePickerProps) {
  const messages = useMessages();
  return (
    <Picker
      {...props}
      title={messages.chooseMonths}
      content={({ close, apply, isMobile, initialFocusRef }) => (
        <MonthRangeBody
          value={value}
          limits={{ min, max }}
          yearCount={isMobile ? 1 : 2}
          initialFocusRef={initialFocusRef}
          onClose={close}
          onApply={(range) => apply(() => onValueChange?.(range))}
        />
      )}
    />
  );
}

interface MonthRangeBodyProps {
  value?: MonthRange;
  limits: MonthLimits;
  yearCount: 1 | 2;
  initialFocusRef: RefObject<HTMLButtonElement | null>;
  onApply: (range: MonthRange) => void;
  onClose: () => void;
}

function MonthRangeBody({ value, limits, yearCount, initialFocusRef, onApply, onClose }: MonthRangeBodyProps) {
  const [[from, to], setRange] = useState(() => [value?.from ?? null, value?.to ?? null]);
  const end = to ?? from;
  return (
    <>
      <MonthGrid
        yearCount={yearCount}
        from={from}
        to={to}
        {...limits}
        onSelect={(month) => setRange(extendRange(from, to, month, (a, b) => compareMonths(a, b) < 0))}
        initialFocusRef={initialFocusRef}
      />
      <PickerActions
        onClose={onClose}
        disabled={[from, end].some((month) => month && isMonthDisabled(month, limits))}
        onApply={() => (from && end ? onApply({ from, to: end }) : onClose())}
      />
    </>
  );
}
