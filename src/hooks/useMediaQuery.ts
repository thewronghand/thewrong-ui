import { useCallback, useSyncExternalStore } from "react";

/**
 * 미디어 쿼리 매칭 여부를 추적하는 훅.
 *
 * 서버와 `matchMedia`가 없는 테스트 환경에서는 false다.
 *
 * @example
 * const isMobile = useMediaQuery("(max-width: 639px)");
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      // jsdom처럼 matchMedia가 없는 곳에서는 지켜볼 것이 없다.
      const mq = window.matchMedia?.(query);
      if (!mq) return () => {};
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    [query],
  );
  // 서버가 그린 화면을 이어받는 첫 렌더에서는 서버와 같은 false를 쓰고, 곧바로 실제 값으로 다시 그린다.
  return useSyncExternalStore(subscribe, () => window.matchMedia?.(query).matches ?? false, () => false);
}

/**
 * Tailwind sm 브레이크포인트(640px) 미만 여부.
 * 모바일 분기에 일관되게 사용.
 */
export const MOBILE_MEDIA_QUERY = "(max-width: 639px)";

/** 화면 폭이 640px 미만인지. 라이브러리의 모바일 분기와 같은 기준이다. */
export function useIsMobile(): boolean {
  return useMediaQuery(MOBILE_MEDIA_QUERY);
}
