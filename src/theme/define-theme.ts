import type { CSSProperties } from "react";

import { normalizeHex } from "./color";
import { SLOTS, type SlotDefinition, type SlotName, type SlotSelector } from "./slots";
import { THEME_TOKENS, type ThemeToken } from "./tokens";

/** 값 하나는 두 모드에 함께 쓰고, 두 개면 `[라이트, 다크]`다. */
export type ThemeValue = string | readonly [light: string, dark: string];

export const STYLE_STATES = [
  ":hover",
  ":active",
  ":focus-visible",
  ":focus-within",
  ":checked",
  ":disabled",
] as const;
export type StyleState = (typeof STYLE_STATES)[number];

type StyleDeclarations = { [P in keyof CSSProperties | ThemeToken]?: ThemeValue };
/** CSS 선언. `":hover"`처럼 상태를 넣으면 그 상태에만 적용한다. */
export type StyleRule = StyleDeclarations & { [S in StyleState]?: StyleDeclarations };

/** 자리 하나의 모양. `base`는 항상, `"variant:primary"`나 `"variant:primary size:large"`는 맞을 때만 적용한다. */
export type SlotStyles<N extends SlotName> = { base?: StyleRule } & {
  [S in SlotSelector<N>]?: StyleRule;
} & { [S in `${SlotSelector<N>} ${SlotSelector<N>}`]?: StyleRule };

export type ComponentStyles = { [N in SlotName]?: SlotStyles<N> };

export type RadiusPreset = "none" | "small" | "medium" | "large" | "full";

export interface ThemeInput {
  /** `data-theme`에 쓸 이름. 생략하면 앱 전체의 기본 테마가 된다. */
  name?: string;
  /** 강조색 하나. `#ffd54a`처럼 적는다. 버튼, 선택, 포커스, 옅은 배경과 그 위 글자색을 라이트·다크 모두 정한다. */
  accent?: string;
  /** 정보 상태의 색. 생략하면 강조색을 정한 테마에서는 파랑이다. */
  info?: string;
  /** 모서리를 둥글게 하는 정도. */
  radius?: RadiusPreset;
  /** 글꼴. 문자열 하나면 본문, 제목, 컨트롤에 함께 쓴다. */
  font?: string | { body?: string; display?: string; control?: string };
  /** 토큰을 직접 바꾼다. accent, radius, font가 정한 값보다 우선한다. */
  tokens?: { [T in ThemeToken]?: ThemeValue };
  /** 컴포넌트의 모양을 바꾼다. */
  components?: ComponentStyles;
}

declare const validated: unique symbol;
export type Theme = Readonly<ThemeInput> & { readonly [validated]: true };

const BUILT_IN_THEMES = ["quiet", "high-contrast"];
const INPUT_KEYS = ["name", "accent", "info", "radius", "font", "tokens", "components"];
export const RADIUS_PRESETS: readonly RadiusPreset[] = ["none", "small", "medium", "large", "full"];

function distance(first: string, second: string): number {
  let row = Array.from({ length: second.length + 1 }, (_, index) => index);
  for (let i = 1; i <= first.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= second.length; j += 1)
      next.push(Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (first[i - 1] === second[j - 1] ? 0 : 1)));
    row = next;
  }
  return row[second.length]!;
}

function unknown(kind: string, value: string, candidates: Iterable<string>): Error {
  const [nearest] = [...candidates]
    .map((candidate) => ({ candidate, gap: distance(value, candidate) }))
    .sort((a, b) => a.gap - b.gap);
  const hint = nearest && nearest.gap <= Math.max(2, value.length / 3) ? ` "${nearest.candidate}"를 쓰려던 것인가요?` : "";
  return new Error(`모르는 ${kind}입니다: "${value}".${hint}`);
}

function checkValue(place: string, value: unknown): void {
  const isPair = Array.isArray(value);
  if (isPair && value.length !== 2) throw new Error(`${place}: 값이 두 개면 [라이트, 다크] 순서로 적습니다.`);
  for (const part of isPair ? value : [value]) {
    if (typeof part !== "string" || part.trim() === "") throw new Error(`${place}: 값은 비어 있지 않은 문자열이어야 합니다.`);
    // 선언 밖으로 새어 나가 다른 규칙을 깨뜨리는 값을 막는다.
    if (/[;{}]|\/\*|\*\//.test(part)) throw new Error(`${place}: 값에 ; { } 와 주석을 쓸 수 없습니다: ${part}`);
  }
}

function checkDeclarations(place: string, declarations: object): void {
  for (const [property, value] of Object.entries(declarations)) {
    if (!/^(--[\w-]+|[a-zA-Z]+)$/.test(property))
      throw new Error(`${place}: 속성은 backgroundColor처럼 적습니다: "${property}"`);
    if (property.startsWith("--") && !THEME_TOKENS.has(property)) throw unknown("토큰", property, THEME_TOKENS);
    checkValue(`${place} ${property}`, value);
  }
}

/** `"variant:primary selected"`를 속성 조건으로 나눈다. 등록되지 않은 이름은 오류다. */
export function parseSelector(slot: string, selector: string): { name: string; value: string }[] {
  if (selector === "base") return [];
  const definition: SlotDefinition = SLOTS[slot as SlotName];
  const known = [
    "base",
    ...Object.entries(definition.values ?? {}).flatMap(([name, values]) => values.map((value) => `${name}:${value}`)),
    ...(definition.states ?? []),
  ];
  return selector.split(" ").map((part) => {
    if (part === "base" || !known.includes(part)) throw unknown(`${slot}의 조건`, part, known);
    const [name, value = ""] = part.split(":") as [string, string?];
    return { name, value };
  });
}

/**
 * 테마를 정의한다. 이름이나 값이 틀리면 바로 오류를 낸다.
 * CSS로 만드는 것은 `buildThemeCss`나 `npx @thewrong/ui theme`이 맡는다.
 *
 * @example
 * ```ts
 * export default defineTheme({
 *   name: "butter",
 *   accent: "#ffd54a",
 *   radius: "large",
 *   components: { button: { base: { fontWeight: "700" } } },
 * });
 * ```
 */
export function defineTheme(input: ThemeInput): Theme {
  for (const key of Object.keys(input)) if (!INPUT_KEYS.includes(key)) throw unknown("테마 항목", key, INPUT_KEYS);
  if (input.name !== undefined) {
    if (!/^[a-z][a-z\d-]*$/.test(input.name))
      throw new Error(`테마 이름은 영어 소문자로 시작하고 소문자, 숫자, -만 씁니다: "${input.name}"`);
    if (BUILT_IN_THEMES.includes(input.name)) throw new Error(`"${input.name}"는 기본으로 들어 있는 테마 이름입니다.`);
  }
  if (input.accent !== undefined) normalizeHex(input.accent);
  if (input.info !== undefined) normalizeHex(input.info);
  if (input.radius !== undefined && !RADIUS_PRESETS.includes(input.radius)) throw unknown("radius", input.radius, RADIUS_PRESETS);
  if (typeof input.font === "string") checkValue("font", input.font);
  else
    for (const [key, value] of Object.entries(input.font ?? {})) {
      if (!["body", "display", "control"].includes(key)) throw unknown("글꼴 자리", key, ["body", "display", "control"]);
      if (value !== undefined) checkValue(`font.${key}`, value);
    }
  checkDeclarations("tokens", input.tokens ?? {});
  for (const token of Object.keys(input.tokens ?? {}))
    if (!THEME_TOKENS.has(token)) throw unknown("토큰", token, THEME_TOKENS);
  for (const [slot, styles] of Object.entries(input.components ?? {})) {
    if (!Object.prototype.hasOwnProperty.call(SLOTS, slot)) throw unknown("컴포넌트 자리", slot, Object.keys(SLOTS));
    for (const [selector, rule] of Object.entries(styles ?? {}) as [string, StyleRule][]) {
      const place = `${slot} "${selector}"`;
      parseSelector(slot, selector);
      const states = Object.entries(rule).filter(([key]) => key.startsWith(":"));
      for (const [state, declarations] of states) {
        if (!(STYLE_STATES as readonly string[]).includes(state)) throw unknown("상태", state, STYLE_STATES);
        checkDeclarations(`${place} ${state}`, declarations as object);
      }
      checkDeclarations(place, Object.fromEntries(Object.entries(rule).filter(([key]) => !key.startsWith(":"))));
    }
  }
  return input as Theme;
}
