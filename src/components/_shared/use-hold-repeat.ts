import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";

const HOLD_DELAY_MS = 400;
const HOLD_INTERVAL_MS = 60;

interface HoldRepeatOptions {
  /** 값을 `count`칸 바꾼다. 바꿨으면 true, 범위 끝이면 false. */
  stepBy: (count: number) => boolean;
  /** 눌러서 바꾸기를 마쳤을 때 한 번 부른다. 누르고 있는 동안에는 손을 뗄 때 부른다. */
  onSettled?: (count: number) => void;
}

/** 누르면 한 칸, 누르고 있으면 이어서 바뀌는 버튼의 이벤트. `NumberInput`과 `DecimalInput`이 함께 쓴다. */
export function useHoldRepeat({ stepBy, onSettled }: HoldRepeatOptions) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 이어서 바뀐 뒤 손을 떼면 click이 한 번 더 오므로 그것은 세지 않는다.
  const hasRepeatedRef = useRef(false);
  // 누르고 있는 동안의 타이머가 최신 값으로 계산하게 한다.
  const stepByRef = useRef(stepBy);
  useEffect(() => {
    stepByRef.current = stepBy;
  });

  const stop = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  };
  useEffect(() => stop, []);
  const start = (count: number) => {
    stop();
    hasRepeatedRef.current = false;
    const repeat = () => {
      hasRepeatedRef.current = true;
      timerRef.current = stepByRef.current(count) ? setTimeout(repeat, HOLD_INTERVAL_MS) : null;
    };
    timerRef.current = setTimeout(repeat, HOLD_DELAY_MS);
  };

  return (count: number) => ({
    onClick: (event: MouseEvent) => {
      // 스크린리더나 음성으로 누른 click은 포인터가 없어 detail이 0이다. 앞에서 누르고 있던 것과 상관없다.
      const isAfterHold = hasRepeatedRef.current && event.detail > 0;
      if (isAfterHold || stepBy(count)) onSettled?.(count);
      hasRepeatedRef.current = false;
    },
    onPointerDown: (event: PointerEvent) => {
      if (event.button === 0) start(count);
    },
    onPointerUp: stop,
    onPointerLeave: () => {
      stop();
      if (hasRepeatedRef.current) onSettled?.(count);
      hasRepeatedRef.current = false;
    },
    onPointerCancel: stop,
  });
}
