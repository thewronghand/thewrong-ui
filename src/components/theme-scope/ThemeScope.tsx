import { forwardRef, useContext, useImperativeHandle, useMemo, useRef, type ComponentPropsWithoutRef } from "react";

import { slot } from "@/components/_shared/slot";
import { ThemeScopeContext } from "@/lib/theme-scope";
import { cn } from "@/lib/utils";

export interface ThemeScopeProps extends ComponentPropsWithoutRef<"div"> {
  /** 켤 테마의 이름. `defineTheme`의 `name`, `"quiet"`, `"high-contrast"`를 쓰고 `"default"`는 기본 모양으로 되돌린다. 생략하면 바깥 테마를 따른다. */
  theme?: string;
  /** 이 안에서만 쓸 모드. 생략하면 바깥을 따른다. */
  mode?: "light" | "dark";
}

/**
 * 화면의 한 부분에만 다른 테마나 모드를 쓴다. 테마 안에 다른 테마를 넣을 수 있다.
 *
 * - 안에서 연 `Modal`, `Menu`, `Select` 목록처럼 `document.body`에 그리는 것도 같은 테마를 쓴다.
 * - 페이지 전체의 테마는 `<html data-theme="…" class="dark">`로 정한다.
 *
 * @example
 * ```tsx
 * <ThemeScope theme="carrot" mode="dark" className="rounded-surface p-6">
 *   <Button>시작하기</Button>
 * </ThemeScope>
 * ```
 */
export const ThemeScope = forwardRef<HTMLDivElement, ThemeScopeProps>(({ theme, mode, className, ...props }, ref) => {
  const outer = useContext(ThemeScopeContext);
  const elementRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => elementRef.current!);
  const scope = useMemo(() => ({ theme: theme ?? outer?.theme, mode: mode ?? outer?.mode, element: elementRef }), [theme, mode, outer]);
  return (
    <ThemeScopeContext.Provider value={scope}>
      <div {...slot("theme-scope")} data-theme={theme} {...props} ref={elementRef} className={cn("bg-bg-page bg-(image:--image-page) font-body-default text-fg-default", mode, className)} />
    </ThemeScopeContext.Provider>
  );
});

ThemeScope.displayName = "ThemeScope";
