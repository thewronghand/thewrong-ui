import { forwardRef, useEffect, useRef, useState, type CSSProperties } from "react";
import { slot } from "@/components/_shared/slot";
import { useOffscreen } from "@/components/_shared/use-offscreen";
import { useStreaming } from "@/components/_shared/use-streaming";
import { cn } from "@/lib/utils";
import { SliderValueTooltip } from "./SliderValueTooltip";
import type { SliderProps } from "./types";
import {
  normalizeSliderValue,
  sliderBox,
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

/** Shift+방향키처럼 값 키와 함께 누르는 키. 이것만 눌렀을 때는 툴팁을 그대로 둔다. */
const MODIFIER_KEYS = new Set(["Shift", "Control", "Alt", "Meta"]);

function contains(element: Element, { clientX, clientY }: PointerEvent) {
  const { left, right, top, bottom } = element.getBoundingClientRect();
  return clientX >= left && clientX <= right && clientY >= top && clientY <= bottom;
}

/** 값 툴팁이 가리키는 것: 현재 값(끄는 중·키보드) 또는 포인터 아래의 값. */
type TooltipTarget = "value" | { offset: number; width: number; thumb: number };

/**
 * 단일 thumb 네이티브 범위 입력. aria-label 또는 연결된 label을 제공한다.
 * 범위 밖 controlled 값은 화면에서만 범위 내로 보정하며 그 자체로 onValueChange를 호출하지 않는다.
 * className으로 폭을 지정할 수 있다(예: w-32).
 *
 * `snapPoints`와 `valueTooltip`은 가로 방향 LTR에서만 쓴다 — 트랙 채움과 위치 계산이 왼쪽에서 오른쪽을 전제한다.
 * RTL이나 세로 슬라이더에서는 두 prop 없이 쓰고 값은 옆에 따로 보인다.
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
  const pressedId = useRef<number | null>(null);
  // 포인터로 값을 고르는 중인지. Firefox는 pointerup 뒤의 mouseup에서 값을 한 번 더 알리므로 pressedId보다 늦게 끈다.
  const isPointing = useRef(false);
  // 키보드로 값을 보는 중인지. 마우스로 초점을 준 뒤 Space 같은 키를 누르면 브라우저가 `:focus-visible`을 켜므로,
  // 초점을 받을 때와 값 키를 누를 때만 켜고 그 뒤에는 `:focus-visible`을 다시 보지 않는다.
  // 다른 키를 누르면 끈다 — 재생처럼 값이 저절로 바뀌는 동안 툴팁이 따라다니지 않게 한다.
  const keyboard = useRef(false);
  const leftWithWindow = useRef(false);
  const initialValue = defaultValue ?? min + (max - min) / 2;
  const [internalValue, setInternalValue] = useState(initialValue);
  const [target, setTarget] = useState<TooltipTarget | null>(null);
  const current = normalizeSliderValue(value ?? internalValue, min, max, step);

  /** 포인터가 떠난 뒤의 대상. 키보드로 보던 중이고 초점이 남아 있으면 현재 값을 계속 보인다. */
  const restingTarget = (): TooltipTarget | null =>
    keyboard.current && document.activeElement === inputRef.current ? "value" : null;

  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form || value !== undefined) return;
    const reset = () => setInternalValue(initialValue);
    form.addEventListener("reset", reset);
    return () => form.removeEventListener("reset", reset);
  }, [value, initialValue]);

  useOffscreen(inputRef);
  const notePick = useStreaming(inputRef, current);

  // 네이티브 range는 입력 밖에서 손을 떼도 드래그가 이어지므로 window에서 끝을 받는다.
  // 조상이 pointerup 전파를 막아도 받도록 capture로 듣는다.
  useEffect(() => {
    const release = (event: Event) => {
      if (pressedId.current === null) return;
      pressedId.current = null;
      setTimeout(() => { if (pressedId.current === null) isPointing.current = false; });
      // Firefox는 끄는 동안 입력 밖에 있어도 :hover로 본다.
      if (!inputRef.current?.matches(":hover") || (event instanceof PointerEvent && !contains(inputRef.current, event))) setTarget(restingTarget());
    };
    const end = (event: PointerEvent) => {
      if (event.pointerId === pressedId.current) release(event);
    };
    window.addEventListener("pointerup", end, true);
    window.addEventListener("pointercancel", end, true);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("pointerup", end, true);
      window.removeEventListener("pointercancel", end, true);
      window.removeEventListener("blur", release);
    };
  }, []);

  const show = (next: TooltipTarget | null) => {
    if (valueTooltip) setTarget(next);
  };
  /** 포인터로 고른 값. 올려 둘 때의 미리보기와 누를 때의 값이 같도록 둘 다 이 함수를 쓴다. */
  const pointedValue = (raw: number, { width, thumb }: { width: number; thumb: number }) =>
    snapPoints ? normalizeSliderValue(snapSliderValue(raw, snapPoints, min, max, width, thumb), min, max, step) : raw;

  const tooltipValue = !valueTooltip || disabled || target === null
    ? null
    : target === "value"
      ? current
      : pointedValue(sliderValueAt(target.offset, min, max, step, target.width, target.thumb), target);

  return (
    <>
      <input
        {...slot("slider")}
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
          const raw = normalizeSliderValue(input.valueAsNumber, min, max, step);
          const next = !isPointing.current ? raw : pointedValue(raw, sliderBox(input));
          notePick();
          if (value === undefined) setInternalValue(next);
          onValueChange?.(next);
        }}
        onPointerDown={(event) => {
          onPointerDown?.(event);
          if (event.button !== 0 || event.currentTarget.matches(":disabled")) return;
          if (event.isPrimary || pressedId.current === null) pressedId.current = event.pointerId;
          isPointing.current = true;
          keyboard.current = false;
          show("value");
        }}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          if (!valueTooltip || pressedId.current !== null || event.currentTarget.matches(":disabled")) return;
          const box = sliderBox(event.currentTarget);
          setTarget({ offset: (event.clientX - box.left) / box.scale, width: box.width, thumb: box.thumb });
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          if (pressedId.current === null) show(restingTarget());
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (MODIFIER_KEYS.has(event.key)) return;
          if (!VALUE_KEYS.has(event.key)) {
            if (keyboard.current) show(null);
            keyboard.current = false;
            return;
          }
          pressedId.current = null;
          isPointing.current = false;
          keyboard.current = true;
          show("value");
        }}
        onFocus={(event) => {
          onFocus?.(event);
          // 창을 바꿨다가 돌아온 것이면 떠나기 전 상태를 그대로 잇는다.
          if (!leftWithWindow.current) keyboard.current = event.currentTarget.matches(":focus-visible");
          leftWithWindow.current = false;
          if (keyboard.current) show("value");
        }}
        onBlur={(event) => {
          onBlur?.(event);
          leftWithWindow.current = document.activeElement === event.currentTarget;
          show(null);
        }}
        className={cn("ui-slider", className)}
        style={{
          ...(snapPoints && sliderMarks(snapPoints, min, max)),
          ...style,
          "--slider-fill": `${sliderPercent(current, min, max)}%`,
          "--slider-value": sliderPercent(current, min, max) / 100,
        } as CSSProperties}
      />
      {tooltipValue !== null && (
        <SliderValueTooltip anchor={inputRef} onDismiss={() => setTarget(null)} offsetAt={(width, thumb) => sliderOffset(tooltipValue, min, max, width, thumb)}>
          {formatValue ? formatValue(tooltipValue) : String(tooltipValue)}
        </SliderValueTooltip>
      )}
    </>
  );
});
