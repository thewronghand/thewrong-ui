import { forwardRef, useImperativeHandle, useRef, useState, type ComponentPropsWithoutRef, type CSSProperties, type PointerEvent } from "react";

import { slot } from "@/components/_shared/slot";
import { useControllable } from "@/components/_shared/use-controllable";
import { useOffscreen } from "@/components/_shared/use-offscreen";
import { useStreaming } from "@/components/_shared/use-streaming";
import { sliderPercent, sliderThumbWidth, sliderValueAt } from "@/components/slider/utils";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { moveThumb, nearestThumb, normalizeRange, type RangeValue } from "./range-utils";

export interface RangeSliderProps extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "children"> {
  /** `[작은 값, 큰 값]`(제어). */
  value?: RangeValue;
  /** @default [min, max] */
  defaultValue?: RangeValue;
  onValueChange?: (value: RangeValue) => void;
  /** 끌기를 마치거나 키를 뗄 때 한 번 부른다. 서버 조회처럼 비싼 일에 쓴다. */
  onValueCommit?: (value: RangeValue) => void;
  /** @default 0 */
  min?: number;
  /** @default 100 */
  max?: number;
  /** @default 1 */
  step?: number;
  /** 두 값 사이의 최소 간격. @default 0 */
  minGap?: number;
  /** 스크린리더에 읽힐 값의 글자. 예: `(v) => \`${v}만원\``. */
  formatValue?: (value: number) => string;
  /** @default "Minimum" */
  startLabel?: string;
  /** @default "Maximum" */
  endLabel?: string;
  /** 폼 제출용 이름. 같은 이름으로 작은 값, 큰 값 순서로 보낸다. */
  name?: string;
  /** @default false */
  disabled?: boolean;
}

/**
 * 손잡이 두 개로 구간을 고르는 슬라이더. 가격대·기간 필터에 쓴다. 값 하나면 `Slider`를 쓴다.
 *
 * - `aria-label`로 무엇의 구간인지 알린다. 고른 값은 화면에 나타나지 않으니 옆에 글자로 보인다.
 * - 가로 방향 LTR에서만 쓴다.
 *
 * @example
 * ```tsx
 * <RangeSlider aria-label="가격" min={0} max={100} value={price} onValueChange={setPrice} formatValue={(v) => `${v}만원`} />
 * ```
 */
export const RangeSlider = forwardRef<HTMLDivElement, RangeSliderProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      onValueCommit,
      min = 0,
      max = 100,
      step = 1,
      minGap = 0,
      formatValue,
      startLabel,
      endLabel,
      name,
      disabled = false,
      className,
      style,
      onPointerDown,
      ...props
    },
    ref,
  ) => {
    const messages = useMessages();
    const rootRef = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => rootRef.current!, []);
    useOffscreen(rootRef);
    const [rawValue, setValue] = useControllable<RangeValue>(value, defaultValue ?? [min, max], onValueChange);
    const current = normalizeRange(rawValue, { min, max, step });
    const notePick = useStreaming(rootRef, current.join());
    const latestRef = useRef(current);
    latestRef.current = current;
    const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
    const [isDragging, setIsDragging] = useState(false);
    // 포인터로 잡아도 코드가 포커스를 옮기므로 브라우저는 `:focus-visible`로 본다. 키를 누를 때까지 링을 숨긴다.
    const [isByPointer, setIsByPointer] = useState(false);

    const move = (thumb: 0 | 1, next: number) => {
      const moved = moveThumb(latestRef.current, thumb, next, { min, max, step, minGap });
      if (moved[0] === latestRef.current[0] && moved[1] === latestRef.current[1]) return;
      latestRef.current = moved;
      notePick();
      setValue(moved);
    };

    // 겹친 두 네이티브 input은 위의 것만 눌리므로, 포인터는 바깥에서 받아 가까운 손잡이로 보낸다.
    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
      onPointerDown?.(event);
      if (disabled || event.button !== 0 || event.defaultPrevented) return;
      event.preventDefault();
      const root = event.currentTarget;
      const thumbWidth = sliderThumbWidth(root);
      const valueAt = (clientX: number) => {
        const box = root.getBoundingClientRect();
        const scale = box.width / root.offsetWidth || 1;
        return sliderValueAt((clientX - box.left) / scale, min, max, step, root.offsetWidth, thumbWidth);
      };
      const target = valueAt(event.clientX);
      const thumb = nearestThumb(latestRef.current, target);
      setIsDragging(true);
      setIsByPointer(true);
      inputRefs.current[thumb]?.focus({ preventScroll: true });
      root.setPointerCapture(event.pointerId);
      move(thumb, target);
      const handleMove = (moveEvent: globalThis.PointerEvent) => move(thumb, valueAt(moveEvent.clientX));
      const handleEnd = () => {
        root.removeEventListener("pointermove", handleMove);
        root.removeEventListener("pointerup", handleEnd);
        root.removeEventListener("pointercancel", handleEnd);
        setIsDragging(false);
        onValueCommit?.(latestRef.current);
      };
      root.addEventListener("pointermove", handleMove);
      root.addEventListener("pointerup", handleEnd);
      root.addEventListener("pointercancel", handleEnd);
    };

    return (
      <div
        {...slot("range-slider", { disabled, dragging: isDragging })}
        role="group"
        {...props}
        ref={rootRef}
        onPointerDown={handlePointerDown}
        data-disabled={disabled || undefined}
        data-by-pointer={isByPointer || undefined}
        className={cn("ui-range-slider", className)}
        style={
          {
            ...style,
            "--range-start": sliderPercent(current[0], min, max) / 100,
            "--range-end": sliderPercent(current[1], min, max) / 100,
          } as CSSProperties
        }
      >
        {([0, 1] as const).map((thumb) => (
          <input
            key={thumb}
            ref={(node) => {
              inputRefs.current[thumb] = node;
            }}
            type="range"
            name={name}
            aria-label={thumb === 0 ? (startLabel ?? messages.minimum) : (endLabel ?? messages.maximum)}
            aria-valuetext={formatValue?.(current[thumb])}
            min={min}
            max={max}
            step={step}
            value={current[thumb]}
            disabled={disabled}
            onChange={(event) => move(thumb, event.target.valueAsNumber)}
            onKeyDown={() => setIsByPointer(false)}
            onBlur={(event) => {
              // 다른 손잡이로 옮기거나 창을 바꾼 것이면 돌아왔을 때도 그대로 둔다.
              if (!inputRefs.current.includes(event.relatedTarget as HTMLInputElement | null) && document.activeElement !== event.target) setIsByPointer(false);
            }}
            onKeyUp={(event) => {
              if (/^(Arrow|Page|Home|End)/.test(event.key)) onValueCommit?.(latestRef.current);
            }}
            className="ui-slider"
          />
        ))}
      </div>
    );
  },
);

RangeSlider.displayName = "RangeSlider";
