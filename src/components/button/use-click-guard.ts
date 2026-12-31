import { type MouseEvent, useEffect, useRef, useState } from "react";

interface ClickGuardOptions {
  disabled: boolean;
  loading: boolean;
  /** 클릭 한 번 뒤에 막아 둘 시간(ms). 0이면 막지 않는다. */
  throttleMs: number;
}

/** 버튼이 지금 눌리는지를 한곳에서 정한다. 클릭은 `guardClick`으로만 내보내 막힌 동안 새지 않게 한다. */
export function useClickGuard({ disabled, loading, throttleMs }: ClickGuardOptions) {
  const [isThrottled, setIsThrottled] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startThrottle = () => {
    if (!throttleMs) return;
    setIsThrottled(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsThrottled(false);
      timerRef.current = null;
    }, throttleMs);
  };

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  // 로딩·연타 방지로 잠시 막힌 상태. 네이티브 disabled로 만들면 포커스가 body로 빠지므로 aria로만 막는다.
  const isPending = loading || isThrottled;
  const isBlocked = disabled || isPending;

  const guardClick =
    <E extends HTMLElement>(onClick: ((event: MouseEvent<E>) => void) | undefined) =>
    (event: MouseEvent<E>) => {
      if (isBlocked) {
        // 네이티브 disabled 버튼처럼 링크 이동과 폼 제출도, 부모의 onClick도 일어나지 않게 한다.
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      startThrottle();
      onClick?.(event);
    };

  return { isPending, isBlocked, guardClick };
}

export type ClickGuard = ReturnType<typeof useClickGuard>;
