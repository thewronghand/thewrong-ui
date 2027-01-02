import { useCallback, useContext, useSyncExternalStore } from "react";

import { ThemeScopeContext } from "@/lib/theme-scope";

const listeners = new Set<() => void>();
let watcher: MutationObserver | undefined;

const notifyAll = () => listeners.forEach((notify) => notify());
/** 테마의 CSS는 첫 화면보다 늦게 올 수 있다. */
const onLoad = ({ target }: Event) => {
  if (target instanceof HTMLLinkElement) notifyAll();
};

/** 페이지의 테마가 바뀌거나 스타일시트가 더해질 때를 알린다. 컴포넌트가 많아도 지켜보는 것은 하나다. */
export function watchTheme(listener: () => void) {
  if (listeners.size === 0 && typeof MutationObserver !== "undefined") {
    watcher = new MutationObserver(notifyAll);
    watcher.observe(document.documentElement, { attributeFilter: ["data-theme", "class", "style"] });
    watcher.observe(document.head, { childList: true });
    document.addEventListener("load", onLoad, true);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    watcher?.disconnect();
    document.removeEventListener("load", onLoad, true);
  };
}

/** 이 자리의 테마가 화면을 재야 아는 값을 쓰는지(`--motion-track`). 쓰지 않는 테마에서는 재지 않는다. */
export function useMotionTrack(): boolean {
  const scope = useContext(ThemeScopeContext);
  // 함수가 매번 바뀌면 React가 그릴 때마다 한 번 더 읽어, 긴 목록을 열 때 스타일을 다시 계산한다.
  const read = useCallback(() => parseFloat(getComputedStyle(scope?.element.current ?? document.documentElement).getPropertyValue("--motion-track")) > 0, [scope]);
  return useSyncExternalStore(watchTheme, read, () => false);
}
