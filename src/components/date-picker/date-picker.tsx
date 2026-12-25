import { useState, type RefObject } from "react";

import { useMessages } from "@/locale/context";
import { Calendar } from "./Calendar";
import { createDateRules, formatDate, parseDate, type DateLimits } from "./calendar-date";
import { Picker, type PickerProps } from "./Picker";
import { PickerActions } from "./picker-parts";

export interface DatePickerProps extends PickerProps, DateLimits {
  /** 고른 날짜(yyyy-MM-dd). 빈 문자열이나 null이면 미선택. */
  value?: string | null;
  /** 적용을 누르면 새 날짜(yyyy-MM-dd)로 호출한다. */
  onValueChange?: (value: string) => void;
}

/**
 * 버튼을 눌러 달력에서 하루를 고른다. 모바일에서는 바텀시트로 열린다.
 *
 * @example
 * ```tsx
 * <DatePicker value={date} onValueChange={setDate} min="2026-01-01">
 *   <Button>{date || "날짜 선택"}</Button>
 * </DatePicker>
 * ```
 */
export function DatePicker({ value, onValueChange, min, max, isDateDisabled, ...props }: DatePickerProps) {
  const messages = useMessages();
  return (
    <Picker
      {...props}
      title={messages.chooseDate}
      content={({ close, apply, initialFocusRef }) => (
        <DatePickerBody
          initialValue={value}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          initialFocusRef={initialFocusRef}
          onClose={close}
          onApply={(date) => apply(() => onValueChange?.(date))}
        />
      )}
    />
  );
}

export interface DatePickerBodyProps extends DateLimits {
  /** 처음 선택된 날짜(yyyy-MM-dd). */
  initialValue?: string | null;
  /** 적용을 누르면 날짜(yyyy-MM-dd)로 호출한다. */
  onApply: (date: string) => void;
  /** 닫기를 누르거나, 고르지 않고 적용을 누르면 호출한다. */
  onClose: () => void;
  /** 열릴 때 포커스할 칸이 담긴다. `Modal`의 `initialFocus`에 함께 넘긴다. */
  initialFocusRef?: RefObject<HTMLButtonElement | null>;
}

/**
 * `DatePicker`의 달력과 닫기·적용 버튼만 그린다. `ModalSubView`처럼 이미 열린 화면 안에 달력을 바로 넣을 때 쓴다.
 */
export function DatePickerBody({ initialValue, onApply, onClose, initialFocusRef, ...limits }: DatePickerBodyProps) {
  const rules = createDateRules(limits);
  const [selected, setSelected] = useState(() => parseDate(initialValue));
  return (
    <>
      <Calendar from={selected} rules={rules} onSelect={setSelected} initialFocusRef={initialFocusRef} />
      <PickerActions
        onClose={onClose}
        // 열기 전부터 고를 수 없는 날이 들어 있을 수 있다.
        disabled={selected !== null && rules.isDisabled(selected)}
        onApply={() => (selected ? onApply(formatDate(selected)) : onClose())}
      />
    </>
  );
}
