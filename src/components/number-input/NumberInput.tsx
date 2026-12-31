import { Minus, Plus } from "@/components/_shared/icons";
import { forwardRef, useEffect, useRef, useState } from "react";

import { getReadOnlyFieldClass } from "@/components/_shared/field-classes";
import { slot } from "@/components/_shared/slot";
import { SLOT_ICON_SIZE_CLASS, type FormFieldSize } from "@/components/_shared/form-size-tokens";
import { DecimalInput, type DecimalInputProps } from "@/components/input";
import { stepDecimal } from "@/components/input/decimal-step";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

const HOLD_DELAY_MS = 400;
const HOLD_INTERVAL_MS = 60;

const BUTTON_WIDTH_CLASS: Record<FormFieldSize, string> = {
  mini: "w-control-mini",
  small: "w-control-small",
  medium: "w-control-medium",
  large: "w-control-large",
};
const RADIUS_CLASS: Record<FormFieldSize, string> = {
  mini: "rounded-control-mini",
  small: "rounded-control-small",
  medium: "rounded-control-medium",
  large: "rounded-control-large",
};

export interface NumberInputProps
  extends Omit<
    DecimalInputProps,
    | "size" | "value" | "defaultValue" | "onChange" | "onValueChange" | "variant" | "emitEmpty" | "label" | "labelMode" | "labelOption"
    | "floatingLabelFilled" | "help" | "containerProps" | "containerRef" | "clearable" | "format"
  > {
  /** 숫자(제어). 빈 칸은 null. */
  value?: number | null;
  /** @default null */
  defaultValue?: number | null;
  /** 숫자가 바뀌면 부른다. 비우면 null. */
  onValueChange?: (value: number | null) => void;
  /** 허용할 소수 자릿수. @default 0 */
  decimalPlaces?: number;
  /** @default "medium" */
  size?: FormFieldSize;
  /** 바깥 상자에 병합하는 클래스. 폭을 정한다. */
  className?: string;
}

/**
 * 양옆 버튼으로 더하고 빼는 숫자 입력칸. 수량·인원처럼 조금씩 바꾸는 값에 쓴다.
 *
 * - 버튼을 누르고 있으면 이어서 바뀌고, 입력칸에서는 ↑·↓(Shift는 10배)로 바꾼다.
 * - 금액처럼 크게 바뀌는 값은 `DecimalInput`이나 `Input format={inputFormats.price}`를 쓴다.
 * - 음수를 받으려면 `allowNegative`를 켠다.
 *
 * @example
 * ```tsx
 * <NumberInput aria-label="수량" value={quantity} onValueChange={setQuantity} min={1} max={99} />
 * ```
 */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      value,
      defaultValue = null,
      onValueChange,
      decimalPlaces = 0,
      allowNegative = false,
      min,
      max,
      step = 1,
      size = "medium",
      disabled = false,
      readOnly = false,
      className,
      ...props
    },
    ref,
  ) => {
    const messages = useMessages();
    const [internal, setInternal] = useState<number | null>(defaultValue);
    const current = value === undefined ? internal : value;
    const holdRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const rootRef = useRef<HTMLDivElement>(null);
    /** 숫자가 어느 쪽으로 바뀌었는지 테마에 알린다. 누르고 있는 동안에는 손을 뗄 때 한 번만 알린다. `jelly`만 쓰는 연출이라 공개 이름으로 적어 두지 않았다. */
    const markStep = (direction: number) => {
      const root = rootRef.current;
      if (!root) return;
      root.style.setProperty("--step-direction", String(Math.sign(direction)));
      root.dataset.stepped = root.dataset.stepped === "a" ? "b" : "a";
    };
    const arrowRef = useRef(0);

    // 이어서 바뀐 뒤 손을 떼면 click이 한 번 더 오므로 그것은 세지 않는다.
    const hasRepeatedRef = useRef(false);

    const setValue = (next: number | null) => {
      if (value === undefined) setInternal(next);
      onValueChange?.(next);
    };
    const getStepped = (count: number) =>
      stepDecimal(current === null ? "" : String(current), step, count, { decimalPlaces, allowNegative, min, max });
    /** 값을 바꿨으면 true. 범위 끝이면 false. */
    const stepBy = (count: number) => {
      const next = getStepped(count);
      if (next === undefined) return false;
      setValue(Number(next));
      return true;
    };
    // 누르고 있는 동안의 타이머가 최신 값으로 계산하게 한다.
    const stepByRef = useRef(stepBy);
    useEffect(() => {
      stepByRef.current = stepBy;
    });

    const stopHold = () => {
      if (holdRef.current) clearTimeout(holdRef.current);
      holdRef.current = null;
    };
    useEffect(() => stopHold, []);
    const startHold = (count: number) => {
      stopHold();
      hasRepeatedRef.current = false;
      const repeat = () => {
        hasRepeatedRef.current = true;
        holdRef.current = stepByRef.current(count) ? setTimeout(repeat, HOLD_INTERVAL_MS) : null;
      };
      holdRef.current = setTimeout(repeat, HOLD_DELAY_MS);
    };

    const name = props["aria-label"];
    const getStepLabel = (count: 1 | -1) => {
      if (name) return count > 0 ? messages.increaseItem(name) : messages.decreaseItem(name);
      return count > 0 ? messages.increase : messages.decrease;
    };

    const renderButton = (count: 1 | -1) => {
      const isBlocked = disabled || readOnly || getStepped(count) === undefined;
      const Icon = count > 0 ? Plus : Minus;
      return (
        <button
          {...slot("number-input-button")}
          type="button"
          // 입력칸의 ↑·↓로 같은 일을 할 수 있어 Tab 순서에서 뺀다.
          tabIndex={-1}
          aria-label={getStepLabel(count)}
          disabled={isBlocked}
          onClick={() => {
            if (hasRepeatedRef.current || stepBy(count)) markStep(count);
            hasRepeatedRef.current = false;
          }}
          onPointerDown={(event) => {
            if (event.button === 0) startHold(count);
          }}
          onPointerUp={stopHold}
          onPointerLeave={() => {
            stopHold();
            if (hasRepeatedRef.current) markStep(count);
            hasRepeatedRef.current = false;
          }}
          onPointerCancel={stopHold}
          className={cn(
            "flex shrink-0 cursor-pointer touch-manipulation items-center justify-center self-stretch text-fg-muted select-none hover:bg-bg-subtle hover:text-fg-default disabled:cursor-not-allowed disabled:bg-transparent disabled:text-icon-disabled",
            BUTTON_WIDTH_CLASS[size],
          )}
        >
          <Icon aria-hidden="true" className={SLOT_ICON_SIZE_CLASS[size]} />
        </button>
      );
    };

    return (
      <div
        {...slot("number-input", { size, invalid: props.hasError, disabled })}
        ref={rootRef}
        className={cn(
          "inline-flex w-40 items-center overflow-hidden border-control bg-bg-surface transition-colors",
          RADIUS_CLASS[size],
          props.hasError ? "border-border-danger focus-within:ring-control focus-within:ring-focus-danger" : "border-border-subtle focus-within:border-border-primary",
          disabled && "bg-bg-disabled",
          getReadOnlyFieldClass(readOnly, disabled),
          className,
        )}
      >
        {renderButton(-1)}
        <DecimalInput
          {...props}
          ref={ref}
          variant="box"
          size={size}
          value={current}
          onKeyDown={(event) => {
            props.onKeyDown?.(event);
            arrowRef.current = event.repeat ? 0 : event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0;
          }}
          onValueChange={(next) => {
            if (arrowRef.current !== 0) markStep(arrowRef.current);
            arrowRef.current = 0;
            setValue(next === "" ? null : Number(next));
          }}
          emitEmpty
          decimalPlaces={decimalPlaces}
          allowNegative={allowNegative}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          readOnly={readOnly}
          // 테두리는 바깥 상자가 그린다. 테두리색을 물려받아 선을 덧그리는 테마에서도 안쪽 선이 없도록 색까지 비운다.
          className="tabular-nums"
          containerProps={{ className: "min-w-0 flex-1 [&>div]:border-0 [&>div]:border-transparent! forced-colors:[&>div]:border-[Canvas]! [&>div]:bg-transparent [&>div]:px-1 [&_input]:text-center" }}
        />
        {renderButton(1)}
      </div>
    );
  },
);

NumberInput.displayName = "NumberInput";
