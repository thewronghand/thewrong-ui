import { reconnectAliases, type ThemeMode } from "./contrast";
import type { ThemeInput, ThemeValue } from "./define-theme";
import { accentColors, neutralColors, statusColors, type StatusName, type Surfaces } from "./roles";
import { motionTokens, radiusTokens, textTokens } from "./shape";
import { BASE_COLORS } from "./tokens";

const DEFAULT_INFO = "#2563eb";
const STATUSES: readonly StatusName[] = ["success", "warning", "error", "info"];

export type TokenInput = Pick<
  ThemeInput,
  "accent" | "neutral" | StatusName | "radius" | "font" | "text" | "motion" | "tokens"
>;

export const valueFor = (mode: ThemeMode, value: ThemeValue): string =>
  typeof value === "string" ? value : value[mode === "light" ? 0 : 1];

/** 기준 색이나 단계 하나에서 만들어지는 토큰. 직접 적은 토큰과 별칭은 들어 있지 않다. */
export function generatedTokens(theme: TokenInput, mode: ThemeMode): Map<string, string> {
  const generated = new Map<string, string>();
  const add = (values: Record<string, string | undefined>) => {
    for (const [name, value] of Object.entries(values)) if (value !== undefined) generated.set(name, value);
  };
  if (theme.neutral !== undefined) add(neutralColors(mode, valueFor(mode, theme.neutral)));

  // 역할 색은 기본 배경이 아니라 이 테마에서 실제로 놓일 배경을 보고 고른다.
  const own = Object.entries(theme.tokens ?? {}).flatMap(([name, value]) => {
    const color = value === undefined ? "" : valueFor(mode, value);
    return name in BASE_COLORS[mode] && /^#[\da-f]{6}$/i.test(color) ? [[name, color.toLowerCase()]] : [];
  });
  const surfaces: Surfaces = { ...BASE_COLORS[mode], ...Object.fromEntries(generated), ...Object.fromEntries(own) };
  if (theme.accent !== undefined) add(accentColors(mode, valueFor(mode, theme.accent), surfaces));
  for (const status of STATUSES) {
    // 배경이 물들면 회색 위에 놓이던 기본 상태 색이 어긋나 보이므로 같은 색을 새 배경에 맞춰 다시 만든다.
    const byDefault = status === "info" ? DEFAULT_INFO : BASE_COLORS.light[`--color-${status}`];
    const isRemade = theme.neutral !== undefined || (status === "info" && theme.accent !== undefined);
    const seed = theme[status] ?? (isRemade ? byDefault : undefined);
    if (seed !== undefined) add(statusColors(mode, status, valueFor(mode, seed), surfaces));
  }

  if (mode === "light") {
    if (theme.radius !== undefined) add(radiusTokens(theme.radius));
    if (theme.text !== undefined) add(textTokens(theme.text));
    if (theme.motion !== undefined) add(motionTokens(theme.motion));
    const font = typeof theme.font === "string" ? { body: theme.font, display: theme.font, control: theme.font } : theme.font;
    for (const [name, value] of Object.entries(font ?? {})) add({ [`--font-${name}`]: value });
  }
  return generated;
}

/** 테마가 한 모드에서 선언할 토큰. */
export function declaredTokens(theme: TokenInput, mode: ThemeMode): Map<string, string> {
  const declared = generatedTokens(theme, mode);
  for (const [name, value] of Object.entries(theme.tokens ?? {}) as [string, ThemeValue | undefined][]) {
    if (value === undefined) continue;
    // 라이브러리의 다크 블록이 색과 그림자를 다시 선언하므로, 값이 하나여도 다크에 다시 적는다.
    // 색 토큰을 가리키는 슬라이더 색도 다크에서 다시 계산해야 한다.
    const isRedeclaredInDark = /^--(color|shadow|slider)-/.test(name);
    if (mode === "light" || isRedeclaredInDark || typeof value !== "string") declared.set(name, valueFor(mode, value));
  }
  reconnectAliases(mode, declared);
  return declared;
}
