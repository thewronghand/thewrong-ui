import { useState } from "react";

import { useMessages } from "@/locale/context";
import { MonthGrid, type MonthGridProps } from "./MonthGrid";
import type { MonthLimits, MonthValue } from "./month-value";
import { Picker, type PickerProps } from "./Picker";

export interface MonthPickerProps extends PickerProps, MonthLimits {
  /** 고른 월. 생략하면 미선택. */
  value?: MonthValue;
  /** 월을 고르면 새 값으로 호출한다. */
  onValueChange?: (value: MonthValue) => void;
}

/** 버튼을 눌러 한 달을 고른다. 고르면 바로 닫힌다. 모바일에서는 바텀시트로 열린다. */
export function MonthPicker({ value, onValueChange, min, max, ...props }: MonthPickerProps) {
  const messages = useMessages();
  return (
    <Picker
      {...props}
      title={messages.chooseMonth}
      content={({ apply, initialFocusRef }) => (
        <MonthPickerBody
          from={value ?? null}
          min={min}
          max={max}
          initialFocusRef={initialFocusRef}
          onSelect={(month) => apply(() => onValueChange?.(month))}
        />
      )}
    />
  );
}

/** 고르면 바로 닫히고 새 `from`은 오지 않는다. 닫히는 동안 고른 칸이 보이도록 고른 달을 들고 있는다. */
function MonthPickerBody({ from, onSelect, ...props }: Pick<MonthGridProps, "from" | "min" | "max" | "initialFocusRef" | "onSelect">) {
  const [picked, setPicked] = useState<MonthValue | null>(null);
  return (
    <MonthGrid
      {...props}
      from={picked ?? from}
      onSelect={(month) => {
        setPicked(month);
        onSelect(month);
      }}
    />
  );
}
