import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";

/** 이 시간(ms) 안에 다시 바뀌면 이어서 바뀌는 것으로 본다. 1초에 열 번 바뀌는 값까지 넉넉히 든다. */
const STREAM_MS = 200;

/**
 * 재생 위치처럼 앱이 값을 이어서 바꾸는 동안 `data-streaming`을 붙인다. 공용 CSS가 여기서 `--slider-chase`를 0으로 만들고, 채움을 늦게 따라오게 하는 테마가 그 시간에 곱한다.
 * 전환은 값이 바뀔 때마다 처음부터 다시 시작하므로, 프레임마다 바뀌면 늦게 따라오는 채움이 제자리에 멈춘다.
 * 사람이 끌거나 키로 바꾼 것은 세지 않는다. 그때 값을 바꾸기 전에 돌려주는 함수를 부르면 표시도 바로 뗀다.
 */
export function useStreaming(ref: RefObject<HTMLElement | null>, value: number | string) {
  const last = useRef({ value, changedAt: -Infinity, pickedAt: -Infinity });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const stop = useCallback(() => {
    clearTimeout(timer.current);
    last.current.changedAt = -Infinity;
    ref.current?.removeAttribute("data-streaming");
  }, [ref]);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node || value === last.current.value) return;
    last.current.value = value;
    const now = performance.now();
    if (now - last.current.pickedAt < STREAM_MS) return;
    const isStreaming = now - last.current.changedAt < STREAM_MS;
    last.current.changedAt = now;
    if (!isStreaming) return;
    node.toggleAttribute("data-streaming", true);
    clearTimeout(timer.current);
    timer.current = setTimeout(stop, STREAM_MS);
  }, [ref, value, stop]);

  // 숨겼다가 다시 보이는 화면(React `Activity`)에서는 요소가 남으므로 표시도 뗀다.
  useLayoutEffect(() => stop, [stop]);

  return useCallback(() => {
    stop();
    last.current.pickedAt = performance.now();
  }, [stop]);
}
