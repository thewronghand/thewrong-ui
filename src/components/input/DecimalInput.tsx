import { forwardRef, useEffect, useState, type KeyboardEvent } from "react";

import { Input } from "./Input";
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
  /** @deprecated `onValueChange`를 쓴다. 둘 다 주면 둘 다 불린다. */
  onChange?: (value: string) => void;
  /** 허용할 소수 자릿수. 0 이상의 유한한 정수로 지정한다. 기본 2. */
  decimalPlaces?: number;
  /** 음수 입력 허용. 기본 false. */
  allowNegative?: boolean;
  /** 빈 값을 onChange로 전달할지 여부. 기본 false. */
  emitEmpty?: boolean;
  /** 허용할 최솟값. */
  min?: number;
  /** 허용할 최댓값. */
  max?: number;
  /** ↑·↓ 키로 더하고 빼는 단위. Shift와 함께 누르면 10배. `decimalPlaces` 자릿수로 나타낼 수 있는
   * 양수로 지정한다. 더 작은 단위는 버려져 값이 바뀌지 않는다. 기본 1. */
  step?: number;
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
 * decimalPlaces보다 긴 제어 값은 이때 그 자릿수로 잘린다.
 * 역할은 글자를 직접 치는 칸이라 textbox로 둔다. 단위나 범위를 보조기술에 알리려면 aria-describedby로 연결한다.
 * 소수점 자릿수와 범위는 호출부에서 지정한다. */
export const DecimalInput = forwardRef<HTMLInputElement, DecimalInputProps>(
  (
    {
      value,
      defaultValue,
      onChange,
      onValueChange,
      decimalPlaces = 2,
      allowNegative = false,
      emitEmpty = false,
      min,
      max,
      step = 1,
      onBlur,
      onKeyDown,
      ...inputProps
    },
    ref,
  ) => {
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

    const emit = (next: string) => {
      onChange?.(next);
      onValueChange?.(next);
    };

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
        if (emitEmpty) emit(next);
      } else if (outcome === "value") {
        setLastValid(next);
        emit(next);
      }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || inputProps.readOnly) return;
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.nativeEvent.isComposing) return;
      event.preventDefault();
      const count = event.shiftKey ? LARGE_STEP_COUNT : 1;
      const next = stepDecimal(
        draft,
        step,
        event.key === "ArrowUp" ? count : -count,
        { decimalPlaces, allowNegative, min, max },
      );
      if (next !== undefined) accept(next);
    };

    return (
      <Input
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
      />
    );
  },
);
DecimalInput.displayName = "DecimalInput";
