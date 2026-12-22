import { useCallback, useRef, useState } from "react";

/**
 * 제어와 비제어를 함께 지원하는 상태. `value`가 undefined가 아니면 제어다.
 * 비제어일 때만 내부 값을 바꾸고, 콜백은 두 경우 모두 부른다. 설정 함수는 렌더가 바뀌어도 그대로다.
 */
export function useControllable<T>(
  value: T | undefined,
  defaultValue: T | (() => T),
  onValueChange?: (value: T) => void,
): [T, (next: T) => void] {
  const [internal, setInternal] = useState<T>(defaultValue);
  const isControlled = value !== undefined;
  const latest = useRef({ isControlled, onValueChange });
  latest.current = { isControlled, onValueChange };
  const setValue = useCallback((next: T) => {
    if (!latest.current.isControlled) setInternal(next);
    latest.current.onValueChange?.(next);
  }, []);
  return [isControlled ? value : internal, setValue];
}
