import { forwardRef, useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { SliderValueTooltip } from "./SliderValueTooltip";
import type { SliderProps } from "./types";
import {
  normalizeSliderValue,
  sliderMarks,
  sliderOffset,
  sliderPercent,
  sliderValueAt,
  snapSliderValue,
} from "./utils";

const VALUE_KEYS = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
]);

/** 값 툴팁이 가리키는 것: 현재 값(끄는 중·키보드) 또는 포인터 아래의 값. */
type TooltipTarget = "value" | { offset: number; width: number };

/**
 * 단일 thumb 네이티브 범위 입력. aria-label 또는 연결된 label을 제공한다.
 * 범위 밖 controlled 값은 화면에서만 범위 내로 보정하며 그 자체로 onValueChange를 호출하지 않는다.
 * className으로 폭을 지정할 수 있다(예: w-32).
 *
 * @example
 * ```tsx
 * <Slider aria-label="음량" min={-30} max={6} step={0.5} snapPoints={[0]} valueTooltip formatValue={(v) => `${v} dB`} />
 * ```
 */
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    min = 0,
    max = 100,
    step = 1,
    value,
    defaultValue,
    onValueChange,
    formatValue,
    snapPoints,
    valueTooltip = false,
    className,
    style,
    disabled,
    "aria-valuetext": ariaValueText,
    onPointerDown,
    onPointerMove,
    onPointerLeave,
    onKeyDown,
    onFocus,
    onBlur,
    ...rest
  },
  ref,
) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pressed = useRef(false);
  const initialValue = defaultValue ?? min + (max - min) / 2;
  const [internalValue, setInternalValue] = useState(initialValue);
  const [target, setTarget] = useState<TooltipTarget | null>(null);
  const current = normalizeSliderValue(value ?? internalValue, min, max, step);

  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form || value !== undefined) return;
    const reset = () => setInternalValue(initialValue);
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [value, initialValue]);

  // 네이티브 range는 입력 밖에서 손을 떼도 드래그가 이어지므로 window에서 끝을 받는다.
  useEffect(() => {
    const end = () => {
      if (!pressed.current) return;
      pressed.current = false;
      if (!inputRef.current?.matches(":hover")) setTarget(null);
    };
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    window.addEventListener("blur", end);
    return () => {
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      window.removeEventListener("blur", end);
    };
  }, []);

  const tooltipValue = !valueTooltip || disabled || target === null
    ? null
    : target === "value"
      ? current
      : sliderValueAt(target.offset, min, max, step, target.width);

  return (
    <>
      <input
        {...rest}
        ref={(node) => {
          inputRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        disabled={disabled}
        aria-valuetext={formatValue ? formatValue(current) : ariaValueText}
        onChange={(event) => {
          const input = event.currentTarget;
          let next = normalizeSliderValue(input.valueAsNumber, min, max, step);
          if (snapPoints && pressed.current)
            next = normalizeSliderValue(snapSliderValue(next, snapPoints, min, max, input.clientWidth), min, max, step);
          if (value === undefined) setInternalValue(next);
          onValueChange?.(next);
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (event.button !== 0) return;
          pressed.current = true;
          setTarget("value");
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          if (!valueTooltip || pressed.current) return;
          const rect = event.currentTarget.getBoundingClientRect();
          setTarget({ offset: event.clientX - rect.left, width: rect.width });
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          if (!pressed.current) setTarget(null);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (VALUE_KEYS.has(event.key)) setTarget("value");
        }}
        onFocus={(event) => {
          onFocus?.(event);
          if (event.currentTarget.matches(":focus-visible")) setTarget("value");
        }}
        onBlur={(event) => {
          onBlur?.(event);
          setTarget(null);
        }}
        className={cn("ui-slider", className)}
        style={{
          ...(snapPoints && sliderMarks(snapPoints, min, max)),
          ...style,
          "--slider-fill": `${sliderPercent(current, min, max)}%`,
        } as CSSProperties}
      />
      {tooltipValue !== null && (
        <SliderValueTooltip anchor={inputRef} offsetAt={(width) => sliderOffset(tooltipValue, min, max, width)}>
          {formatValue ? formatValue(tooltipValue) : String(tooltipValue)}
        </SliderValueTooltip>
      )}
    </>
  );
});
