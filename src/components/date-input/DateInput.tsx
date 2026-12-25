import { useMergeRefs } from "@floating-ui/react";
import { forwardRef, useEffect, useRef, type ComponentPropsWithoutRef } from "react";

import { useFieldControl } from "@/components/_shared/field-context";
import { Calendar } from "@/components/_shared/icons";
import { slot } from "@/components/_shared/slot";
import { DatePicker } from "@/components/date-picker";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

export interface DateInputProps
  extends Omit<ComponentPropsWithoutRef<"input">, "type" | "value" | "defaultValue" | "onChange" | "size" | "min" | "max" | "step" | "style" | "children"> {
  /** yyyy-MM-dd 또는 빈 문자열. */
  value: string;
  /** 직접 입력하거나 달력에서 고르면 새 날짜(yyyy-MM-dd, 지우면 빈 문자열)로 호출한다. */
  onValueChange?: (value: string) => void;
  /** 고를 수 있는 가장 이른 날(yyyy-MM-dd). 직접 친 날짜는 막지 않고 브라우저의 폼 검사에서 오류가 된다. @default "1900-01-01" */
  min?: string;
  /** 고를 수 있는 가장 늦은 날(yyyy-MM-dd). 직접 친 날짜는 막지 않고 브라우저의 폼 검사에서 오류가 된다. @default "9999-12-31" */
  max?: string;
  /** 고를 수 없는 날이면 true를 돌려준다. 직접 친 날짜는 막지 않고 브라우저의 폼 검사에서 오류가 된다. */
  isDateDisabled?: (date: string) => boolean;
  /** 폼을 제출할 때 쓰는 이름. 값은 yyyy-MM-dd로 보낸다. */
  name?: string;
  /** 입력과 달력을 막는다. 폼을 제출할 때 값도 빠진다. */
  disabled?: boolean;
  /** 값의 대비를 유지하면서 입력과 달력을 막는다. 폼을 제출할 때 값은 보낸다. */
  readOnly?: boolean;
  /** 비워 두면 폼을 제출하지 못하게 한다. */
  required?: boolean;
  /** 입력 id. 생략하면 자동으로 만들고, `Field` 안에서는 라벨과 자동으로 연결된다. */
  id?: string;
  /** @default "small" */
  size?: "mini" | "small";
  /** 보이는 라벨이 없을 때 쓰는 접근성 이름. `Field` 안에서는 생략한다. */
  "aria-label"?: string;
  /** 오류 상태. 테두리를 오류 색으로 바꾸고 `aria-invalid`를 준다. @default false */
  hasError?: boolean;
  /** 위쪽 테두리에 걸쳐 보이는 작은 라벨. `SearchBox`의 다른 칸과 같은 모양이다. */
  label?: string;
  /** 입력 상자에 병합하는 클래스. 폭은 `w-full`처럼 정한다. */
  className?: string;
  /** true면 모바일에서도 달력을 popover로 연다. `Modal`, `Drawer`, `BottomSheet` 안에서는 자동으로 적용된다. */
  disableMobileSheet?: boolean;
}

/**
 * 직접 치거나 오른쪽 버튼의 달력에서 고르는 날짜 칸. `ref`와 나머지 속성은 안쪽 `<input type="date">`에 붙는다.
 *
 * @example
 * ```tsx
 * <Field label="시작일">
 *   <DateInput name="start" value={start} onValueChange={setStart} min="2026-01-01" required />
 * </Field>
 * ```
 */
export const DateInput = forwardRef<HTMLInputElement, DateInputProps>(
  (
    {
      value,
      onValueChange,
      // 해를 치는 중의 0026년 같은 값을 브라우저가 오류로 보게 한다. 달력도 같은 범위를 쓴다.
      min = "1900-01-01",
      max = "9999-12-31",
      isDateDisabled,
      disabled = false,
      readOnly = false,
      id,
      size = "small",
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      hasError = false,
      label,
      className,
      disableMobileSheet,
      ...props
    },
    ref,
  ) => {
    const messages = useMessages();
    const { controlProps } = useFieldControl({
      id,
      label,
      isLabelVisible: false,
      hasError,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
    });
    const inputRef = useRef<HTMLInputElement>(null);
    const mergedRef = useMergeRefs([inputRef, ref]);

    // min과 max는 브라우저가 검사하지만 하루씩 빠진 날은 모르므로 직접 알린다.
    const isUnavailable = value !== "" && Boolean(isDateDisabled?.(value));
    const unavailableMessage = messages.dateUnavailable;
    useEffect(() => {
      inputRef.current?.setCustomValidity(isUnavailable ? unavailableMessage : "");
    }, [isUnavailable, unavailableMessage]);

    const isMini = size === "mini";
    const name = ariaLabel ?? label;
    return (
      <div
        {...slot("date-input", { size, invalid: hasError, disabled })}
        className={cn(
          "group relative flex items-center gap-1 rounded-lg border border-border-subtle bg-bg-surface transition-colors focus-within:border-primary-indicator",
          isMini ? "h-control-small w-30 pl-control-pad-mini pr-0.5" : "h-control-medium w-36 pl-control-pad-small pr-1",
          hasError && "border-border-danger focus-within:border-border-danger",
          disabled ? "bg-bg-disabled" : readOnly && "bg-bg-subtle",
          className,
        )}
      >
        <input
          {...props}
          {...controlProps}
          ref={mergedRef}
          type="date"
          value={value}
          onChange={(event) => onValueChange?.(event.target.value)}
          min={min}
          max={max}
          disabled={disabled}
          readOnly={readOnly}
          className={cn(
            "search-box-date-input min-w-0 flex-1 bg-transparent outline-none",
            isMini ? "text-control-mini" : "text-control-small",
            disabled ? "cursor-not-allowed text-fg-disabled" : value ? "text-fg-default" : "text-fg-subtle",
          )}
        />
        <DatePicker
          value={value}
          onValueChange={onValueChange}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          disabled={disabled || readOnly}
          disableMobileSheet={disableMobileSheet}
        >
          <button
            type="button"
            aria-label={name ? messages.chooseItemFromCalendar(name) : messages.chooseFromCalendar}
            className={cn(
              "flex shrink-0 items-center justify-center rounded text-fg-subtle transition-colors focus-visible:outline-hidden focus-visible:ring-button focus-visible:ring-focus-primary",
              "enabled:cursor-pointer enabled:hover:bg-bg-subtle enabled:hover:text-fg-default disabled:cursor-not-allowed disabled:text-fg-disabled",
              isMini ? "h-5 w-5" : "h-6 w-6",
            )}
          >
            <Calendar aria-hidden className={isMini ? "h-3 w-3" : "h-3.5 w-3.5"} />
          </button>
        </DatePicker>
        {/* 빈 칸에도 브라우저가 "연도-월-일"을 보이므로 라벨을 안에 넣으면 겹친다. 늘 테두리 위에 둔다. */}
        {label && (
          <span
            {...slot("date-input-label")}
            aria-hidden="true"
            className={cn("pointer-events-none absolute -top-2 left-2 bg-bg-surface px-1 text-fg-muted group-focus-within:text-primary-fg", isMini ? "text-[10px]" : "text-xs")}
          >
            {label}
          </span>
        )}
      </div>
    );
  },
);

DateInput.displayName = "DateInput";
