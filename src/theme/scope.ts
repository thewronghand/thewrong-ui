/**
 * 테마와 모드가 겹칠 때 가장 가까운 것만 적용하는 선택자.
 *
 * `@scope`는 지원 브라우저(Safari 17.4, Firefox 146부터)가 라이브러리의 기준보다 좁아 `:not()`으로 쓴다.
 * 안쪽에서 바깥 테마로 한 번 되돌아가는 세 겹까지 맞고, 특이도에는 더하지 않는다.
 */
function nearest(own: string, other: string): string {
  const inside = (selector: string) => `${selector}, ${selector} *`;
  return `:where(${inside(own)}):where(:not(${inside(`${own} ${other}`)}), ${inside(`${own} ${other} ${own}`)})`;
}

/** 다크로 그리는 요소. `.light`로 감싼 곳은 뺀다. */
export const IN_DARK = nearest(".dark", ".light");

export interface ThemeScopes {
  /** 토큰을 선언하는 요소. */
  tokens: Record<"light" | "dark", string>;
  /** 컴포넌트 규칙 뒤에 붙여 범위를 좁힌다. */
  rules: Record<"light" | "dark", string>;
}

/** 이름이 없으면 앱 전체, 있으면 `data-theme`이 붙은 범위다. */
export function themeScopes(name: string | undefined): ThemeScopes {
  if (name === undefined) {
    // 테마 안의 테마는 라이브러리 기본값으로 되돌아간 뒤 시작한다. 앱의 기본 테마도 거기에 다시 얹는다.
    const nested = ":where([data-theme] [data-theme])";
    return {
      tokens: { light: `:root,\n.light,\n${nested}`, dark: `.dark,\n${nested}${IN_DARK}` },
      rules: { light: "", dark: IN_DARK },
    };
  }
  const own = `[data-theme="${name}"]`;
  const within = nearest(own, `[data-theme]:not(${own})`);
  // 이름 있는 테마는 불러온 순서와 상관없이 앱의 기본 테마를 이겨야 한다.
  return {
    tokens: {
      light: `${own}[data-theme],\n.light.light${within}`,
      dark: `${own}[data-theme]${IN_DARK},\n.dark.dark${within}`,
    },
    rules: { light: within, dark: `${within}${IN_DARK}` },
  };
}
