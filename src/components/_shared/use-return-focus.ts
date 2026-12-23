import type { FloatingContext } from "@floating-ui/react";
import { useCallback, useLayoutEffect, useRef } from "react";

/**
 * 패널에서 값을 고르면 닫히기를 기다리지 않고 포커스를 트리거로 돌려준다.
 *
 * FloatingFocusManager는 패널이 사라진 뒤에 포커스를 돌려준다. 고르자마자 모달을 열면 모달이 가져간 포커스를 그때 빼앗고,
 * 모달은 사라진 항목을 열기 직전 요소로 기억해 닫을 때 돌아갈 곳을 잃는다.
 *
 * `target`은 FloatingFocusManager의 `returnFocus`에 넘기고, `returnNow`는 값을 알리기 전에 부른다.
 */
export function useReturnFocus({ open, refs }: Pick<FloatingContext, "open" | "refs">) {
  const target = useRef<HTMLElement | null>(null);
  // 고른 뒤에도 열려 있으면(호출부가 닫지 않으면) 다음에 닫힐 때 다시 돌려준다.
  useLayoutEffect(() => {
    target.current = open ? (refs.domReference.current as HTMLElement | null) : null;
  });
  const returnNow = useCallback((element?: HTMLElement | null) => {
    (element ?? (refs.domReference.current as HTMLElement | null))?.focus({ preventScroll: true });
    // FloatingFocusManager가 다시 돌려주지 않게, 포커스해도 아무 일이 없는 떨어진 요소를 준다.
    // 비워 두면 트리거가 사라졌을 때 대신 만든 요소에 포커스해 모달에서 빼앗는다.
    target.current = document.createElement("span");
  }, [refs]);
  return { target, returnNow };
}
