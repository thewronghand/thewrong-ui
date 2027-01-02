import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";

/** 이 시간(ms) 안에 다시 바뀌면 이어서 바뀌는 것으로 본다. 1초에 열 번 바뀌는 값까지 넉넉히 든다. */
const STREAM_MS = 200;

/**
 * 재생 위치처럼 앱이 값을 이어서 바꾸는 동안 `data-streaming`을 붙인다. 공용 CSS가 여기서 전환을 끈다.
 * 전환은 값이 바뀔 때마다 처음부터 다시 시작하므로, 프레임마다 바뀌면 늦게 따라오는 채움이 제자리에 멈춘다.
 * 사람이 끌거나 키로 바꾼 것은 세지 않는다. 돌려주는 함수를 그때 부른다.
 */
export function useStreaming(ref: RefObject<HTMLElement | null>, value: number | string) {
  const last = useRef({ value, changedAt: -Infinity, pickedAt: -Infinity });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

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
    timer.current = setTimeout(() => node.removeAttribute("data-streaming"), STREAM_MS);
  }, [ref, value]);

  useLayoutEffect(() => () => clearTimeout(timer.current), []);

  return useCallback(() => { last.current.pickedAt = performance.now(); }, []);
}
