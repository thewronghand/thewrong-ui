import { useCallback, useContext, useSyncExternalStore } from "react";

import { ThemeScopeContext } from "@/lib/theme-scope";

const listeners = new Set<() => void>();
let watcher: MutationObserver | undefined;

/** 페이지의 테마가 바뀔 때를 알린다. 컴포넌트가 많아도 지켜보는 것은 하나다. */
function subscribe(listener: () => void) {
  if (listeners.size === 0 && typeof MutationObserver !== "undefined") {
    watcher = new MutationObserver(() => listeners.forEach((notify) => notify()));
    watcher.observe(document.documentElement, { attributeFilter: ["data-theme", "class", "style"] });
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) watcher?.disconnect();
  };
}

/** 이 자리의 테마가 화면을 재야 아는 값을 쓰는지(`--motion-track`). 쓰지 않는 테마에서는 재지 않는다. */
export function useMotionTrack(): boolean {
  const scope = useContext(ThemeScopeContext);
  // 함수가 매번 바뀌면 React가 그릴 때마다 한 번 더 읽어, 긴 목록을 열 때 스타일을 다시 계산한다.
  const read = useCallback(() => parseFloat(getComputedStyle(scope?.element.current ?? document.documentElement).getPropertyValue("--motion-track")) > 0, [scope]);
  return useSyncExternalStore(subscribe, read, () => false);
}
