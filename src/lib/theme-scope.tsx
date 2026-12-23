import { createContext, useContext, type ReactNode, type RefObject } from "react";

export interface ThemeScopeValue {
  theme?: string;
  mode?: "light" | "dark";
  /** 감싼 요소. CSS로 움직이지 못하는 곳에서 이 자리의 토큰을 읽는다. */
  element: RefObject<HTMLElement | null>;
}

export const ThemeScopeContext = createContext<ThemeScopeValue | null>(null);

/**
 * `document.body`로 나가는 내용에 감싼 테마를 다시 입힌다. 테마로 감싸지 않은 화면에는 요소를 더하지 않는다.
 * 자리를 차지하지 않는 요소라 안쪽의 위치 계산에 영향을 주지 않는다.
 */
export function ThemedPortalContent({ children }: { children: ReactNode }) {
  const scope = useContext(ThemeScopeContext);
  if (!scope) return children;
  return (
    <div data-theme={scope.theme} className={[scope.mode, "text-fg-default font-body-default"].filter(Boolean).join(" ")} style={{ display: "contents" }}>
      {children}
    </div>
  );
}
