import { afterEach, describe, expect, it, vi } from "vitest";

const effects = vi.hoisted(() => [] as Array<() => void | (() => void)>);
vi.mock("react", () => ({
  useRef: () => ({ current: {} }),
  useCallback: (callback: unknown) => callback,
  useEffect: (effect: () => void | (() => void)) => effects.push(effect),
}));

import { useInfiniteScroll } from "./useInfiniteScroll";

afterEach(() => {
  effects.length = 0;
  vi.unstubAllGlobals();
});

describe("표 끝 감지", () => {
  // 행이 늘자마자 끝으로 내리면 "안 보임"과 "보임"이 한 번에 온다.
  it.each([
    [[false, true], 1],
    [[true, false], 0],
    [[true], 1],
  ])("한 번에 온 기록 %j에서는 마지막 상태를 따른다", (states, calls) => {
    let notify: (entries: { isIntersecting: boolean }[]) => void = () => {};
    vi.stubGlobal("IntersectionObserver", class {
      constructor(callback: typeof notify) { notify = callback; }
      observe() {}
      disconnect() {}
    });
    const onLoadMore = vi.fn();
    useInfiniteScroll({ onLoadMore, hasMore: true, isFetching: false });
    effects.forEach((effect) => effect());
    notify(states.map((isIntersecting) => ({ isIntersecting })));
    expect(onLoadMore).toHaveBeenCalledTimes(calls);
  });
});
