import { Check, Clock } from "@/components/_shared/icons";
import { useRef, useState, type KeyboardEvent, type RefObject } from "react";

import { getReadOnlyFieldClass } from "@/components/_shared/field-classes";
import { slot } from "@/components/_shared/slot";
import { useFieldControl } from "@/components/_shared/field-context";
import { Picker, type PickerProps } from "@/components/date-picker/Picker";
import { PickerActions } from "@/components/date-picker/picker-parts";
import { Select, type SelectTriggerRef } from "@/components/select";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";
import {
  formatDigitStream,
  formatTime,
  isValidTimeDraft,
  normalizeTime,
  padTimeUnit,
  parseTime,
  type PendingTime,
  type TimePrecision,
} from "./time-utils";

export type { TimePrecision } from "./time-utils";

export interface TimePickerProps extends PickerProps {
  /** `"HH:mm"` 또는 `"HH:mm:ss"`. 빈 문자열이면 미선택. */
  value: string;
  /** 적용을 누르면 새 시각으로 호출한다. */
  onValueChange?: (value: string) => void;
  /** 초까지 고르면 `"second"`. */
  precision: TimePrecision;
}

export interface TimeInputProps {
  /** `"HH:mm"` 또는 `"HH:mm:ss"`. 빈 문자열이면 미입력. */
  value: string;
  /** 입력 중인 값(`"12:3"`처럼 덜 쓴 값 포함)이나 피커에서 적용한 시각으로 호출한다. */
  onValueChange?: (value: string) => void;
  /** 초까지 받으면 `"second"`. */
  precision: TimePrecision;
  /** 입력 id. 생략하면 자동으로 만들고, `Field` 안에서는 라벨과 자동으로 연결된다. */
  id?: string;
  /** 접근성 이름. `Field` 안에서는 생략하면 Field의 라벨을 쓴다. @default "Time" */
  "aria-label"?: string;
  /** 빈 칸 안내. 기본은 `00:00` 또는 `00:00:00`. */
  placeholder?: string;
  /** 입력과 피커를 막는다. */
  disabled?: boolean;
  /** 값의 대비를 유지하면서 입력과 선택을 막는다. */
  readOnly?: boolean;
  /** 입력 상자에 병합하는 클래스. */
  className?: string;
  /** 모바일에서도 시트 대신 popover를 쓴다. Modal·Drawer 안에서는 자동으로 적용된다. */
  disableMobileSheet?: boolean;
  /** 높이. */
  size?: "small" | "medium";
  /** 추가로 연결할 설명 요소의 id. `FieldMessage`는 자동으로 연결된다. */
  "aria-describedby"?: string;
  /** 오류 상태. 테두리를 오류 색으로 바꾸고 보조기술에 알린다. */
  "aria-invalid"?: boolean;
  /** react-hook-form이 첫 오류 칸을 찾을 때 쓰는 표시. */
  "data-rhf-invalid"?: boolean;
}

/** 버튼을 눌러 시·분 또는 시·분·초를 고른다. 모바일에서는 바텀시트로 열린다. */
export function TimePicker({ value, onValueChange, precision, ...props }: TimePickerProps) {
  const messages = useMessages();
  return (
    <Picker
      {...props}
      title={messages.chooseTime}
      // 포커스를 받으면 목록이 바로 펼쳐지므로 열 때 옮기지 않는다.
      movesFocus={false}
      content={({ close, apply }) => (
        <TimePanel
          initialValue={value}
          precision={precision}
          onClose={close}
          onApply={(next) => apply(() => onValueChange?.(next))}
        />
      )}
    />
  );
}

interface TimePanelProps {
  initialValue: string;
  precision: TimePrecision;
  onClose: () => void;
  onApply: (value: string) => void;
}

function TimePanel({ initialValue, precision, onClose, onApply }: TimePanelProps) {
  const messages = useMessages();
  const [pending, setPending] = useState(() => parseTime(initialValue));
  const time = normalizeTime(pending, precision);
  const [openUnit, setOpenUnit] = useState<string | null>(null);
  const hourRef = useRef<SelectTriggerRef | null>(null);
  const minuteRef = useRef<SelectTriggerRef | null>(null);
  const secondRef = useRef<SelectTriggerRef | null>(null);
  const moveToNextUnit = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.key !== "Tab" ||
      event.shiftKey ||
      !(event.target instanceof HTMLInputElement)
    )
      return;
    const next =
      event.target === hourRef.current
        ? minuteRef
        : event.target === minuteRef.current && precision === "second"
          ? secondRef
          : null;
    if (!next) return;
    event.preventDefault();
    next.current?.focus();
  };
  const unit = (
    key: keyof PendingTime,
    label: string,
    placeholder: string,
    max: number,
    ref: RefObject<SelectTriggerRef | null>,
  ) => (
    <TimeUnitSelect
      label={label}
      placeholder={placeholder}
      value={pending[key]}
      max={max}
      open={openUnit === key}
      onOpenChange={(open) =>
        setOpenUnit((current) =>
          open ? key : current === key ? null : current,
        )
      }
      onChange={(value) => setPending({ ...pending, [key]: value })}
      inputRef={ref}
    />
  );
  return (
    <div className="min-w-60 sm:w-72" onKeyDown={moveToNextUnit}>
      <div
        className={cn(
          "grid items-end gap-2",
          precision === "second" ? "grid-cols-3" : "grid-cols-2",
        )}
      >
        {unit("hour", messages.hour, "HH", 23, hourRef)}
        {unit("minute", messages.minute, "MM", 59, minuteRef)}
        {precision === "second" && unit("second", messages.second, "SS", 59, secondRef)}
      </div>
      <PickerActions
        onClose={onClose}
        disabled={!time}
        applyIcon={<Check aria-hidden className="h-4 w-4" />}
        onApply={() => time && onApply(formatTime(time, precision))}
      />
    </div>
  );
}

function TimeUnitSelect({
  label,
  placeholder,
  value,
  max,
  open,
  onOpenChange,
  onChange,
  inputRef,
}: {
  label: string;
  placeholder: string;
  value: string;
  max: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (value: string) => void;
  inputRef: RefObject<SelectTriggerRef | null>;
}) {
  const options = Array.from({ length: max + 1 }, (_, index) => ({
    value: padTimeUnit(index),
    label: padTimeUnit(index),
  }));
  if (value && !options.some((option) => option.value === value))
    options.push({ value, label: value });
  return (
    <Select
      size="small"
      ref={inputRef}
      label={label}
      labelOption="sustain"
      options={options}
      value={value}
      placeholder={placeholder}
      onValueChange={onChange}
      open={open}
      onOpenChange={onOpenChange}
      searchable
      openOnFocus
      validateSearchQuery={(query) =>
        query === "" || (/^\d{1,2}$/.test(query) && Number(query) <= max)
      }
      onSearchChange={(query) => {
        if (open || query !== "") onChange(query);
      }}
      searchDebounceMs={false}
      searchPlaceholder={placeholder}
      // 목록이 닫힌 칸은 읽기 전용이라 글자를 지울 수 없다. X를 두지 않으므로 키로만 비운다.
      containerProps={{
        onKeyDown: (event) => {
          if (!open && (event.key === "Backspace" || event.key === "Delete")) onChange("");
        },
      }}
    />
  );
}

/** 직접 시간 입력과 피커 버튼을 함께 제공하는 제어 입력. */
export function TimeInput({
  value,
  onValueChange,
  precision,
  id,
  "aria-label": ariaLabel,
  placeholder,
  disabled,
  readOnly = false,
  className,
  disableMobileSheet,
  size = "medium",
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  "data-rhf-invalid": dataRHFInvalid,
}: TimeInputProps) {
  const messages = useMessages();
  const { controlProps } = useFieldControl({
    id,
    label: messages.time,
    isLabelVisible: false,
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid || undefined,
  });
  const isInvalid = dataRHFInvalid || Boolean(controlProps["aria-invalid"]);
  return (
    <div
      {...slot("time-input", { size, invalid: isInvalid, disabled })}
      className={cn(
        "flex min-w-0 w-full items-center border border-border-subtle bg-bg-surface transition-colors focus-within:border-border-primary",
        size === "small"
          ? "h-control-small rounded-control-small px-control-pad-small text-control-small"
          : "h-control-medium rounded-control-medium px-control-pad-medium font-control-field",
        isInvalid && "border-border-danger focus-within:border-border-danger",
        disabled && "bg-bg-disabled text-fg-disabled",
        getReadOnlyFieldClass(readOnly, disabled),
        className,
      )}
    >
      <input
        {...controlProps}
        data-rhf-invalid={dataRHFInvalid ? "true" : undefined}
        value={value}
        placeholder={
          placeholder ?? (precision === "second" ? "00:00:00" : "00:00")
        }
        disabled={disabled}
        readOnly={readOnly}
        inputMode="numeric"
        maxLength={precision === "second" ? 8 : 5}
        onChange={(event) => {
          if (readOnly) return;
          const formatted = formatDigitStream(event.target.value, precision);
          if (formatted !== null && isValidTimeDraft(formatted, precision))
            onValueChange?.(formatted);
        }}
        className="w-0 min-w-0 flex-1 self-stretch bg-transparent text-fg-default outline-hidden placeholder:text-fg-subtle disabled:cursor-not-allowed disabled:text-fg-disabled disabled:placeholder:text-fg-disabled"
      />
      <TimePicker
        value={value}
        precision={precision}
        disabled={disabled || readOnly}
        disableMobileSheet={disableMobileSheet}
        onValueChange={onValueChange}
      >
        <button
          type="button"
          aria-label={messages.chooseItem(ariaLabel ?? messages.time)}
          data-field-affordance="true"
          className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded text-fg-subtle transition-colors enabled:hover:bg-bg-subtle enabled:hover:text-fg-default disabled:cursor-not-allowed disabled:text-fg-disabled"
        >
          <Clock aria-hidden className="h-3.5 w-3.5" />
        </button>
      </TimePicker>
    </div>
  );
}
