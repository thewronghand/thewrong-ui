import { contrast, normalizeHex } from "./color";
import { BASE_COLORS, TOKEN_ALIASES } from "./tokens";

export type ThemeMode = "light" | "dark";
export type ColorRole = keyof typeof BASE_COLORS.light extends `--color-${infer Role}` ? Role : never;

/** 함께 놓이는 두 색과 지켜야 할 최소 대비. 내장 테마와 직접 만든 테마가 같은 목록을 쓴다. */
export const CONTRAST_PAIRS: readonly (readonly [ColorRole, ColorRole, number])[] = [
  ["fg-danger", "error-surface", 4.5],
  ["error-fg", "error-surface", 4.5],
  ["fg-disabled", "bg-disabled", 3],
  ["fg-on-primary", "primary", 4.5],
  ["fg-on-primary", "primary-hover", 4.5],
  ["fg-on-primary", "primary-active", 4.5],
  ["fg-on-error", "error", 4.5],
  ["fg-on-error", "error-hover", 4.5],
  ["fg-on-error", "error-active", 4.5],
  ["primary-fg", "primary-subtle", 4.5],
  ["error-fg", "error-subtle", 4.5],
  ["fg-accent", "bg-subtle", 4.5],
  // Badge와 Alert의 글자. 상태 글자는 카드나 페이지에 바로 놓이기도 한다.
  ["fg-on-success", "success", 4.5],
  ["fg-on-warning", "warning", 4.5],
  ["fg-on-info", "info", 4.5],
  ["fg-inverse", "neutral-fill", 4.5],
  ["neutral-fg", "neutral-subtle", 4.5],
  ["success-fg", "success-subtle", 4.5],
  ["success-fg", "bg-surface", 4.5],
  ["success-fg", "bg-page", 4.5],
  ["warning-fg", "warning-subtle", 4.5],
  ["warning-fg", "bg-surface", 4.5],
  ["warning-fg", "bg-page", 4.5],
  ["info-fg", "info-subtle", 4.5],
  ["info-fg", "bg-surface", 4.5],
  ["info-fg", "bg-page", 4.5],
  ["fg-tooltip", "bg-tooltip", 4.5],
  ["fg-toast", "bg-toast", 4.5],
  ["fg-default", "bg-page", 4.5],
  ["fg-muted", "bg-surface", 4.5],
  ["fg-muted", "bg-page", 4.5],
  // tertiary 버튼, Kbd, 코드 블록의 제목 줄.
  ["fg-muted", "bg-subtle", 4.5],
  ["fg-default", "bg-surface", 4.5],
  // fieldset 비활성 표식·텍스트와 건너뛴 단계의 테두리.
  ["fg-default", "bg-disabled", 4.5],
  ["fg-default", "bg-radio-disabled-indicator", 3],
  ["fg-default", "bg-subtle", 4.5],
  ["fg-default", "bg-table-row-selected", 4.5],
  ["fg-default", "bg-table-row-selected-hover", 4.5],
  ["fg-subtle", "bg-surface", 4.5],
  ["fg-subtle", "bg-page", 4.5],
  // Slider 채움·thumb, Progress 채움, Tabs 선택 표시줄과 링크 포커스 링은 같은 색을 쓴다.
  ["primary-fg", "bg-surface", 4.5],
  ["primary-fg", "bg-page", 4.5],
  // Progress 채움과 트랙. 배경 둘은 위의 더 엄격한 4.5:1 계약으로 검증한다.
  ["primary-fg", "bg-subtle", 3],
  // Slider의 채워지지 않은 트랙도 두 배경에서 식별되어야 한다.
  ["icon-secondary", "bg-surface", 3],
  ["icon-secondary", "bg-page", 3],
  ["error-fg", "bg-page", 4.5],
  // 차트의 막대, 선, 조각과 범례의 표시.
  ["chart-1", "bg-surface", 3],
  ["chart-1", "bg-page", 3],
  ["chart-2", "bg-surface", 3],
  ["chart-2", "bg-page", 3],
  ["chart-3", "bg-surface", 3],
  ["chart-3", "bg-page", 3],
  ["chart-4", "bg-surface", 3],
  ["chart-4", "bg-page", 3],
  ["chart-5", "bg-surface", 3],
  ["chart-5", "bg-page", 3],
  ["chart-6", "bg-surface", 3],
  ["chart-6", "bg-page", 3],
  ["fg-subtle", "bg-subtle", 4.5],
  ["fg-danger-placeholder", "bg-surface", 4.5],
  ["error-fg", "bg-surface", 4.5],
  // 채움과 링 사이에는 배경색 띠가 있어 채움이 아닌 실제 인접 면을 검증한다.
  ["focus-primary", "bg-page", 3],
  ["focus-primary", "bg-surface", 3],
  ["focus-primary", "bg-subtle", 3],
  ["focus-primary", "bg-table-header", 3],
  ["focus-primary", "bg-table-row-even", 3],
  ["focus-primary", "bg-table-row-odd", 3],
  ["focus-primary", "bg-table-row-hover", 3],
  ["focus-primary", "bg-table-row-selected", 3],
  ["focus-primary", "bg-table-row-selected-hover", 3],
  ["focus-primary-soft", "bg-page", 3],
  ["focus-primary-soft", "bg-surface", 3],
  ["focus-primary-soft", "bg-subtle", 3],
  ["focus-primary-soft", "bg-table-header", 3],
];

export interface ContrastProblem {
  mode: ThemeMode;
  foreground: string;
  background: string;
  /** 실제 대비. 색을 읽을 수 없어 확인하지 못했으면 undefined. */
  ratio?: number;
  minimum: number;
}

/** 테마가 바꾼 색이 든 짝만 검사한다. 기본값끼리의 짝은 라이브러리의 테스트가 맡는다. */
export function findContrastProblems(mode: ThemeMode, declared: ReadonlyMap<string, string>): ContrastProblem[] {
  const base: Record<string, string> = BASE_COLORS[mode];
  const valueOf = (name: string): string => {
    const own = declared.get(name);
    const [, reference, fallback] = own?.match(/^var\((--[\w-]+)(?:, var\((--[\w-]+)\))?\)$/) ?? [];
    // 테마의 CSS가 정하는 변수는 여기서 알 수 없어 대신 쓰이는 색으로 잰다.
    if (reference) return valueOf(fallback !== undefined && !declared.has(reference) && base[reference] === undefined ? fallback : reference);
    return own ?? base[name]!;
  };
  return CONTRAST_PAIRS.flatMap(([foreground, background, minimum]) => {
    const names = [`--color-${foreground}`, `--color-${background}`] as const;
    if (!names.some((name) => declared.has(name))) return [];
    const problem = { mode, foreground: names[0], background: names[1], minimum };
    let ratio: number;
    try {
      ratio = contrast(normalizeHex(valueOf(names[0])), normalizeHex(valueOf(names[1])));
    } catch {
      return [problem];
    }
    return ratio >= minimum ? [] : [{ ...problem, ratio }];
  });
}

/** 원본만 바꾼 별칭을 같은 자리에 다시 선언한다. */
export function reconnectAliases(mode: ThemeMode, declared: Map<string, string>): void {
  for (const { alias, source, mode: only } of TOKEN_ALIASES)
    if ((only === undefined || only === mode) && declared.has(source) && !declared.has(alias))
      declared.set(alias, `var(${source})`);
}
