import { forwardRef, useEffect, useState, type KeyboardEvent } from "react";

import { InputField } from "./Input";
import { StepButtons } from "./StepButtons";
import { stepDecimal } from "./decimal-step";
import { validateDecimalDraft } from "./decimal-validation";
import type { InputProps } from "./types";

export interface DecimalInputProps extends Omit<
  InputProps,
  "value" | "defaultValue" | "onChange" | "onValueChange" | "type" | "step"
> {
  /** 제어 값. `null`과 `undefined`는 빈 칸이다. */
  value?: string | number | null;
  /** 제어하지 않을 때의 처음 값. */
  defaultValue?: string | number | null;
  /** 유효한 값이 되면 문자열로 전달한다. */
  onValueChange?: (value: string) => void;
  /** 허용할 소수 자릿수. 0 이상의 유한한 정수로 지정한다. 기본 2. */
  decimalPlaces?: number;
  /** 음수 입력 허용. 기본 false. */
  allowNegative?: boolean;
  /** 빈 값을 onValueChange로 전달할지 여부. 기본 false. */
  emitEmpty?: boolean;
  /** 허용할 최솟값. */
  min?: number;
  /** 허용할 최댓값. */
  max?: number;
  /** ↑·↓ 키와 버튼으로 더하고 빼는 단위. Shift와 함께 누르면 10배. `decimalPlaces` 자릿수로 나타낼 수 있는
   * 양수로 지정한다. 더 작은 단위는 버려져 값이 바뀌지 않는다. 기본 1. */
  step?: number;
  /** 칸 안 오른쪽에 값을 한 칸(`step`)씩 바꾸는 위아래 버튼을 둔다. 누르고 있으면 이어서 바뀐다.
   * 더 바꿀 수 없는 쪽과 `disabled`, `readOnly`에서는 꺼진다.
   * 스크린리더가 어느 칸의 버튼인지 읽게 하려면 `aria-label`이나 `label`로 칸의 이름을 준다. 기본 false. */
  showStepButtons?: boolean;
}

/** Shift+↑·↓가 한 번에 움직이는 단계 수. */
const LARGE_STEP_COUNT = 10;

function asText(value: string | number | null | undefined): string {
  return value === null || value === undefined ? "" : String(value);
}

/** 소수 입력을 문자열로 전달한다. 범위 밖이지만 완성 가능한 접두사는 임시로 유지하고
 * 포커스를 잃으면 마지막 유효 값으로 복원한다. 빈 값도 전달하려면 emitEmpty를 켠다.
 * ↑·↓ 키는 값을 step만큼 바꾸고 min·max에서 멈춘다. 이 키의 커서 이동과
 * Shift 선택은 하지 않으며, onKeyDown에서 preventDefault하면 값을 바꾸지 않는다.
 * 마우스로도 한 칸씩 바꾸게 하려면 showStepButtons를 켠다.
 * decimalPlaces보다 긴 제어 값은 이때 그 자릿수로 잘린다.
 * 역할은 글자를 직접 치는 칸이라 textbox로 둔다. 단위나 범위를 보조기술에 알리려면 aria-describedby로 연결한다.
 * 소수점 자릿수와 범위는 호출부에서 지정한다. */
export const DecimalInput = forwardRef<HTMLInputElement, DecimalInputProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      decimalPlaces = 2,
      allowNegative = false,
      emitEmpty = false,
      min,
      max,
      step = 1,
      showStepButtons = false,
      onBlur,
      onKeyDown,
      ...inputProps
    },
    ref,
  ) => {
    const { size = "medium", variant = "box" } = inputProps;
    const isLocked = Boolean(inputProps.disabled || inputProps.readOnly);
    const controlled = value !== undefined;
    const [draft, setDraft] = useState(() => asText(value ?? defaultValue));
    const [lastValid, setLastValid] = useState(() =>
      asText(value ?? defaultValue),
    );
    useEffect(() => {
      if (controlled) {
        const next = asText(value);
        setDraft(next);
        setLastValid(next);
      }
    }, [controlled, value]);

    const accept = (next: string) => {
      const outcome = validateDecimalDraft(next, {
        decimalPlaces,
        allowNegative,
        min,
        max,
      });
      if (outcome === "reject") return;
      setDraft(next);
      if (outcome === "empty") {
        if (emitEmpty) onValueChange?.(next);
      } else if (outcome === "value") {
        setLastValid(next);
        onValueChange?.(next);
      }
    };

    const getStepped = (count: number) =>
      stepDecimal(draft, step, count, { decimalPlaces, allowNegative, min, max });
    /** 값을 바꿨으면 true. 범위 끝이거나 잠겼으면 false. 누르고 있는 동안 잠기면 거기서 멈춘다. */
    const stepBy = (count: number) => {
      if (isLocked) return false;
      const next = getStepped(count);
      if (next === undefined) return false;
      accept(next);
      return true;
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || inputProps.readOnly) return;
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.nativeEvent.isComposing) return;
      event.preventDefault();
      const count = event.shiftKey ? LARGE_STEP_COUNT : 1;
      stepBy(event.key === "ArrowUp" ? count : -count);
    };

    return (
      <InputField
        {...inputProps}
        ref={ref}
        type="text"
        inputMode="decimal"
        value={draft}
        onChange={(event) => accept(event.target.value)}
        onBlur={(event) => {
          if (draft !== lastValid) setDraft(lastValid);
          onBlur?.(event);
        }}
        onKeyDown={handleKeyDown}
        controls={
          showStepButtons && (
            <StepButtons
              size={typeof size === "string" ? size : "medium"}
              variant={variant}
              name={inputProps["aria-label"] ?? inputProps.label}
              stepBy={stepBy}
              canStep={(count) => !isLocked && getStepped(count) !== undefined}
            />
          )
        }
      />
    );
  },
);
DecimalInput.displayName = "DecimalInput";
