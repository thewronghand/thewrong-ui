import type { CSSProperties } from "react";

import { normalizeHex } from "./color";
import { checkCss } from "./custom-css";
import { generatedTokens } from "./declared-tokens";
import { ICON_NAME, ICON_NAME_RULE, ICONS, type IconName } from "./icons";
import { MOTION_PRESETS, RADIUS_PRESETS, type MotionPreset, type RadiusPreset, type TextScale } from "./shape";
import { SLOTS, type OpenSlotName, type SlotDefinition, type SlotName, type SlotSelector } from "./slots";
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
  "::before",
  "::after",
] as const;
export type StyleState = (typeof STYLE_STATES)[number];

type StyleDeclarations = { [P in keyof CSSProperties | ThemeToken]?: ThemeValue };
/** CSS 선언. `":hover"`처럼 상태를 넣으면 그 상태에만 적용한다. `"::before"`와 `"::after"`는 앞뒤에 장식을 붙인다. */
export type StyleRule = StyleDeclarations & { [S in StyleState]?: StyleDeclarations };

/** 자리 하나의 모양. `base`는 항상, `"variant:primary"`나 `"variant:primary size:large"`는 맞을 때만 적용한다. */
export type SlotStyles<N extends SlotName> = { base?: StyleRule } & {
  [S in SlotSelector<N>]?: StyleRule;
} & { [S in `${SlotSelector<N>} ${SlotSelector<N>}`]?: StyleRule };

export type ComponentStyles = { [N in SlotName]?: SlotStyles<N> };

/** 새 variant의 모양. 바깥 키는 자리, 안쪽 키는 variant 이름이다. */
export type VariantStyles = { [N in OpenSlotName]?: Readonly<Record<string, StyleRule>> };

export interface ThemeWhen {
  /** 화면 폭(px). `from`은 이상, `below`는 미만이다. */
  width?: { from?: number; below?: number };
  /** `coarse`는 손가락, `fine`은 마우스처럼 정확한 입력이다. */
  pointer?: "coarse" | "fine";
  /** 사용자가 높은 대비를 고른 경우. */
  contrast?: "more";
}

/** 조건이 맞을 때만 덮는 값. 여러 개가 맞으면 뒤에 적은 것이 이긴다. */
export interface ThemeCondition {
  when: ThemeWhen;
  radius?: RadiusPreset | number;
  text?: TextScale;
  tokens?: { [T in ThemeToken]?: ThemeValue };
  components?: ComponentStyles;
}

export interface ThemeInput {
  /** `data-theme`에 쓸 이름. 생략하면 앱 전체의 기본 테마가 된다. */
  name?: string;
  /** 이어받을 테마. 여기에 적은 것만 바뀐다. 이름은 이어받지 않는다. */
  extends?: Theme;
  /** 강조색 하나. `#ffd54a`처럼 적는다. 버튼, 선택, 포커스, 옅은 배경과 그 위 글자색을 라이트·다크 모두 정한다. */
  accent?: ThemeValue;
  /** 배경, 테두리, 글자의 회색을 물들일 색. 선명한 색일수록 진하게 물든다. */
  neutral?: ThemeValue;
  /** 성공 상태의 색. */
  success?: ThemeValue;
  /** 주의 상태의 색. */
  warning?: ThemeValue;
  /** 오류 상태와 위험한 버튼의 색. */
  error?: ThemeValue;
  /** 정보 상태의 색. 생략하면 강조색이나 중립색을 정한 테마에서는 파랑이다. */
  info?: ThemeValue;
  /** 모서리를 둥글게 하는 정도. 숫자는 중간 크기 버튼의 반경(px)이고 나머지는 비율로 맞춘다. */
  radius?: RadiusPreset | number;
  /** 글꼴. 문자열 하나면 본문, 제목, 컨트롤에 함께 쓴다. 글꼴 파일은 앱이 불러온다. */
  font?: string | { body?: string; display?: string; control?: string };
  /** 글자 크기 단계. */
  text?: TextScale;
  /** 움직임의 빠르기. 숫자는 기본 시간에 곱하는 배율이고 0이면 움직이지 않는다. */
  motion?: MotionPreset | number;
  /** 토큰을 직접 바꾼다. 위의 항목이 정한 값보다 우선한다. */
  tokens?: { [T in ThemeToken]?: ThemeValue };
  /** 컴포넌트의 모양을 바꾼다. */
  components?: ComponentStyles;
  /** 새 variant를 더한다. `{ button: { brand: { … } } }`는 `<Button variant="brand">`가 된다. */
  variants?: VariantStyles;
  /** 아이콘을 바꾼다. 값은 `<svg …>…</svg>` 문자열이고 글자색을 따른다. */
  icons?: { [I in IconName]?: string };
  /** 앱이 `createIcon`으로 등록한 아이콘의 그림. 키는 `createIcon`에 준 이름이고 값은 `icons`와 같다. */
  appIcons?: Readonly<Record<string, string>>;
  /**
   * `components`로 적을 수 없는 것(`@property`, `@keyframes`, 브라우저가 그리는 부품, `:has()`)만 적는 CSS.
   * 테마 밖으로 새지 않도록 선택자마다 테마를 켠 자리를 뜻하는 `:theme`을 붙인다. 예: `[data-ui="slider"]:theme::-webkit-slider-thumb`.
   * 다른 이름과 겹치지 않도록 `@property`와 `@keyframes`의 이름은 테마 이름으로 시작한다. `components`보다 뒤에 놓인다.
   */
  css?: string;
  /** 화면 폭, 입력 장치, 대비 설정에 따라 덮을 값. */
  conditions?: readonly ThemeCondition[];
}

declare const validated: unique symbol;
export type Theme = Readonly<Omit<ThemeInput, "extends">> & { readonly [validated]: true };

const BUILT_IN_THEMES = ["quiet", "high-contrast", "default"];
const SEEDS = ["accent", "neutral", "success", "warning", "error", "info"] as const;
const INPUT_KEYS = ["name", "extends", ...SEEDS, "radius", "font", "text", "motion", "tokens", "components", "variants", "icons", "appIcons", "css", "conditions"];
const CONDITION_KEYS = ["when", "radius", "text", "tokens", "components"];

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
export function parseSelector(slot: string, selector: string, variants: VariantStyles = {}): { name: string; value: string }[] {
  if (selector === "base") return [];
  const definition: SlotDefinition = SLOTS[slot as SlotName];
  const known = [
    "base",
    ...Object.entries(definition.values ?? {}).flatMap(([name, values]) => values.map((value) => `${name}:${value}`)),
    ...(definition.states ?? []),
    ...Object.keys(variants[slot as OpenSlotName] ?? {}).map((value) => `${definition.open}:${value}`),
  ];
  return selector.split(" ").map((part) => {
    if (part === "base" || !known.includes(part)) throw unknown(`${slot}의 조건`, part, known);
    const [name, value = ""] = part.split(":") as [string, string?];
    return { name, value };
  });
}

function checkRange(place: string, value: unknown, minimum: number, maximum: number): void {
  if (typeof value !== "number" || !(value >= minimum && value <= maximum))
    throw new Error(`${place}: ${minimum}부터 ${maximum} 사이의 숫자로 적습니다: ${String(value)}`);
}

function checkPreset(place: string, value: string | number, presets: readonly string[], maximum: number): void {
  if (typeof value === "number") checkRange(place, value, 0, maximum);
  else if (!presets.includes(value)) throw unknown(place, value, presets);
}

function checkKeys(kind: string, value: object, known: readonly string[]): void {
  for (const key of Object.keys(value)) if (!known.includes(key)) throw unknown(kind, key, known);
}

function checkText(text: TextScale): void {
  checkKeys("text 항목", text, ["base", "ratio"]);
  if (text.base !== undefined) checkRange("text.base", text.base, 12, 24);
  if (text.ratio !== undefined) checkRange("text.ratio", text.ratio, 1, 1.6);
}

function checkTokens(tokens: object): void {
  for (const token of Object.keys(tokens)) if (!THEME_TOKENS.has(token)) throw unknown("토큰", token, THEME_TOKENS);
  checkDeclarations("tokens", tokens);
}

function checkRule(place: string, rule: StyleRule): void {
  const entries = Object.entries(rule);
  for (const [state, declarations] of entries.filter(([key]) => key.startsWith(":"))) {
    if (!(STYLE_STATES as readonly string[]).includes(state)) throw unknown("상태", state, STYLE_STATES);
    checkDeclarations(`${place} ${state}`, declarations as object);
  }
  checkDeclarations(place, Object.fromEntries(entries.filter(([key]) => !key.startsWith(":"))));
}

function checkComponents(components: ComponentStyles, variants: VariantStyles | undefined): void {
  for (const [slot, styles] of Object.entries(components)) {
    if (!Object.prototype.hasOwnProperty.call(SLOTS, slot)) throw unknown("컴포넌트 자리", slot, Object.keys(SLOTS));
    for (const [selector, rule] of Object.entries(styles ?? {}) as [string, StyleRule][]) {
      parseSelector(slot, selector, variants);
      checkRule(`${slot} "${selector}"`, rule);
    }
  }
}

function checkVariants(variants: VariantStyles): void {
  const open = Object.entries(SLOTS as Record<string, SlotDefinition>).filter(([, definition]) => definition.open !== undefined);
  for (const [slot, styles] of Object.entries(variants)) {
    const definition = open.find(([name]) => name === slot)?.[1];
    if (!definition) throw unknown("variant를 더할 수 있는 자리", slot, open.map(([name]) => name));
    for (const [name, rule] of Object.entries(styles)) {
      const place = `${slot} variant "${name}"`;
      if (!/^[a-z][a-z\d-]*$/.test(name)) throw new Error(`${place}: 이름은 영어 소문자로 시작하고 소문자, 숫자, -만 씁니다.`);
      if (definition.values?.[definition.open!]?.includes(name))
        throw new Error(`${place}: 이미 있는 이름입니다. 모양을 바꾸려면 components에 "${definition.open}:${name}"으로 적습니다.`);
      checkRule(place, rule);
    }
  }
}

function checkIcons(icons: object, appIcons: object): void {
  for (const name of Object.keys(icons))
    if (!(ICONS as readonly string[]).includes(name)) throw unknown("아이콘", name, ICONS);
  for (const name of Object.keys(appIcons)) {
    if (!ICON_NAME.test(name)) throw new Error(`앱 아이콘 "${name}": ${ICON_NAME_RULE}`);
    if ((ICONS as readonly string[]).includes(name)) throw new Error(`앱 아이콘 "${name}": 라이브러리에 있는 이름입니다. icons에 적습니다.`);
  }
  for (const [name, svg] of [...Object.entries(icons), ...Object.entries(appIcons)]) {
    if (typeof svg !== "string" || !/^\s*<svg[\s>][\s\S]*<\/svg>\s*$/.test(svg)) throw new Error(`아이콘 "${name}": <svg …>…</svg> 문자열로 적습니다.`);
    if (!/viewBox=/.test(svg)) throw new Error(`아이콘 "${name}": 크기를 맞출 수 있게 viewBox를 적습니다.`);
  }
}

function checkCondition(condition: ThemeCondition, index: number, variants: VariantStyles | undefined): void {
  const place = `conditions[${index}]`;
  checkKeys("조건 항목", condition, CONDITION_KEYS);
  const { when } = condition;
  if (typeof when !== "object" || when === null || Object.keys(when).length === 0)
    throw new Error(`${place}: when에 width, pointer, contrast 가운데 하나 이상을 적습니다.`);
  checkKeys("when 항목", when, ["width", "pointer", "contrast"]);
  if (when.width !== undefined) {
    const { from, below } = when.width;
    checkKeys("width 항목", when.width, ["from", "below"]);
    if (from === undefined && below === undefined) throw new Error(`${place}: width에는 from이나 below를 적습니다.`);
    for (const value of [from, below]) if (value !== undefined) checkRange(`${place} width`, value, 1, 10000);
    if (from !== undefined && below !== undefined && from >= below) throw new Error(`${place}: from은 below보다 작아야 합니다.`);
  }
  if (when.pointer !== undefined && !["coarse", "fine"].includes(when.pointer)) throw unknown("pointer", when.pointer, ["coarse", "fine"]);
  if (when.contrast !== undefined && when.contrast !== "more") throw unknown("contrast", when.contrast, ["more"]);
  if (condition.radius !== undefined) checkPreset("radius", condition.radius, RADIUS_PRESETS, 40);
  if (condition.text !== undefined) checkText(condition.text);
  checkTokens(condition.tokens ?? {});
  checkComponents(condition.components ?? {}, variants);
}

type Nested = { [key: string]: unknown };
/** 안쪽 객체까지 합친다. 문자열이나 배열은 뒤의 값으로 바꾼다. */
function mergeDeep(base: object | undefined, own: object | undefined): object | undefined {
  if (!base || !own) return own ?? base;
  const merged: Nested = { ...base };
  for (const [key, value] of Object.entries(own)) {
    const previous = merged[key];
    const isNested = [previous, value].every((item) => typeof item === "object" && item !== null && !Array.isArray(item));
    merged[key] = isNested ? mergeDeep(previous as object, value as object) : value;
  }
  return merged;
}

/** 테마의 CSS(`css`)가 정하는 변수를 쓴 색이면(`var(--변수, 대신 쓸 색)`) 대신 쓸 색을 돌려준다. 앱이 제 CSS에서 정하는 변수는 건드리지 않는다. */
function fallbackOf(color: string, css: string): string | undefined {
  const [, name, fallback] = /^var\((--[\w-]+), (var\(--[\w-]+\))\)$/.exec(color) ?? [];
  return name !== undefined && new RegExp(`${name}\\s*:`).test(css) ? fallback : undefined;
}

/**
 * 테마의 CSS가 짝으로 맞춘 툴팁의 바탕과 글자색은 하나만 다시 적으면 어긋난다. 남은 하나를 대신 쓸 색으로 되돌린 것을 돌려준다.
 * 다시 적은 색(`written`)도 테마의 CSS가 정하는 변수를 쓰는 모드에서는 그대로 둔다.
 */
function unpaired(written: ThemeInput["tokens"] = {}, tokens: ThemeInput["tokens"] = {}, css = ""): ThemeInput["tokens"] {
  const inModes = (value: ThemeValue) => (typeof value === "string" ? [value, value] : [...value]);
  return Object.fromEntries(([["--color-bg-tooltip", "--color-fg-tooltip"], ["--color-fg-tooltip", "--color-bg-tooltip"]] as const).flatMap(([one, other]) => {
    const [value, left] = [written[one], tokens[other]];
    if (value === undefined || left === undefined || written[other] !== undefined) return [];
    const colors = inModes(value);
    const before = inModes(left);
    const [light, dark] = before.map((color, mode) => (fallbackOf(colors[mode]!, css) === undefined ? fallbackOf(color, css) : undefined) ?? color);
    return light === before[0] && dark === before[1] ? [] : [[other, [light!, dark!] as const]];
  }));
}

function inherit({ extends: base, ...own }: ThemeInput): Omit<ThemeInput, "extends"> {
  if (base === undefined) return own;
  const { name: _name, ...rest } = base;
  // 원본이 직접 적은 토큰이라도, 이 테마가 다시 정한 기준 색에서 나오는 것은 새 값을 따른다.
  const { tokens: _tokens, ...seeds } = own;
  const regenerated = generatedTokens(seeds, "light");
  const isDropped = (name: string) => regenerated.has(name) && own.tokens?.[name as ThemeToken] === undefined;
  // 툴팁의 글자색은 바탕과 짝이라, 원본의 바탕을 버리고 새로 만들면 함께 버린다. 바탕을 직접 적었으면 원본의 글자색을 남긴다.
  const tokens = Object.fromEntries(Object.entries(rest.tokens ?? {}).filter(([name]) => !isDropped(name === "--color-fg-tooltip" ? "--color-bg-tooltip" : name)));
  const font = (value: ThemeInput["font"]) => (typeof value === "string" ? { body: value, display: value, control: value } : value);
  const allTokens = { ...tokens, ...unpaired(own.tokens, tokens, rest.css), ...own.tokens };
  const merged = {
    ...rest,
    ...own,
    font: mergeDeep(font(rest.font), font(own.font)),
    text: mergeDeep(rest.text, own.text),
    tokens: allTokens,
    components: mergeDeep(rest.components, own.components),
    variants: mergeDeep(rest.variants, own.variants),
    icons: mergeDeep(rest.icons, own.icons),
    appIcons: mergeDeep(rest.appIcons, own.appIcons),
    css: [rest.css, own.css].filter((css) => css !== undefined).join("\n") || undefined,
    conditions: [...(rest.conditions ?? []), ...(own.conditions ?? []).map((condition) => (condition.tokens ? { ...condition, tokens: { ...unpaired(condition.tokens, allTokens, rest.css), ...condition.tokens } } : condition))],
  } as Omit<ThemeInput, "extends">;
  return Object.fromEntries(Object.entries(merged).filter(([, value]) => value !== undefined));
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
 *   neutral: "#8a7a5c",
 *   radius: "large",
 *   components: { button: { base: { fontWeight: "700" } } },
 * });
 * ```
 */
export function defineTheme(input: ThemeInput): Theme {
  checkKeys("테마 항목", input, INPUT_KEYS);
  if (input.name !== undefined) {
    if (!/^[a-z][a-z\d-]*$/.test(input.name))
      throw new Error(`테마 이름은 영어 소문자로 시작하고 소문자, 숫자, -만 씁니다: "${input.name}"`);
    if (BUILT_IN_THEMES.includes(input.name)) throw new Error(`"${input.name}"는 기본으로 들어 있는 테마 이름입니다.`);
  }
  if (input.extends !== undefined && (typeof input.extends !== "object" || input.extends === null))
    throw new Error("extends에는 defineTheme으로 만든 테마를 넣습니다.");
  for (const seed of SEEDS) {
    const value = input[seed];
    if (value === undefined) continue;
    checkValue(seed, value);
    for (const color of typeof value === "string" ? [value] : value) normalizeHex(color);
  }
  if (input.radius !== undefined) checkPreset("radius", input.radius, RADIUS_PRESETS, 40);
  if (input.motion !== undefined) checkPreset("motion", input.motion, MOTION_PRESETS, 4);
  if (input.text !== undefined) checkText(input.text);
  if (typeof input.font === "string") checkValue("font", input.font);
  else
    for (const [key, value] of Object.entries(input.font ?? {})) {
      if (!["body", "display", "control"].includes(key)) throw unknown("글꼴 자리", key, ["body", "display", "control"]);
      if (value !== undefined) checkValue(`font.${key}`, value);
    }
  checkTokens(input.tokens ?? {});
  checkVariants(input.variants ?? {});
  checkIcons(input.icons ?? {}, input.appIcons ?? {});
  if (input.css !== undefined) checkCss(input.css);

  const theme = inherit(input);
  checkComponents(theme.components ?? {}, theme.variants);
  (theme.conditions ?? []).forEach((condition, index) => checkCondition(condition, index, theme.variants));
  return theme as Theme;
}
