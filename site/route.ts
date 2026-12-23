import { useMemo, useSyncExternalStore } from "react";

export interface Route {
  /** 컴포넌트나 문서의 이름. 첫 화면은 빈 문자열이다. */
  page: string;
  /** 페이지 안의 위치. `#theming--dark`의 `dark`다. */
  section: string;
}

const subscribe = (listener: () => void) => {
  addEventListener("hashchange", listener);
  return () => removeEventListener("hashchange", listener);
};
const getHash = () => location.hash;

/** 주소의 # 뒤를 페이지와 위치로 나눈다. */
export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, getHash);
  return useMemo(() => {
    const [page = "", ...section] = decodeURIComponent(hash.slice(1)).split("--");
    return { page, section: section.join("--") };
  }, [hash]);
}
