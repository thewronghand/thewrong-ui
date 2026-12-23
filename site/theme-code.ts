import type { ComponentStyles, StyleRule, ThemeInput, ThemeValue } from "@thewrong/ui/theme";

import type { Draft } from "./look";

/** 모양을 바꿀 곳. `selector`는 `"base"`나 `"variant:primary"`, `state`는 `":hover"`나 빈 문자열이다. */
export interface Place {
  slot: string;
  selector: string;
  state: string;
}
type Rules = Record<string, Record<string, Record<string, unknown>>>;

const isEmpty = (value: unknown) => typeof value === "object" && value !== null && !Array.isArray(value) && Object.keys(value).length === 0;
/** 값을 넣는다. undefined면 지우고, 비게 된 바깥 객체도 함께 지운다. */
function put(target: Record<string, unknown> | undefined, [key, ...rest]: string[], value: unknown): Record<string, unknown> {
  const copy = { ...target };
  const next = rest.length === 0 ? value : put(copy[key!] as Record<string, unknown> | undefined, rest, value);
  if (next === undefined || (rest.length > 0 && isEmpty(next))) delete copy[key!];
  else copy[key!] = next;
  return copy;
}

export function getStyle(components: ComponentStyles | undefined, { slot, selector, state }: Place, property: string): ThemeValue | undefined {
  const rule = (components as Rules | undefined)?.[slot]?.[selector];
  return ((state === "" ? rule : rule?.[state]) as Record<string, ThemeValue> | undefined)?.[property];
}

export function setStyle(components: ComponentStyles | undefined, { slot, selector, state }: Place, property: string, value: ThemeValue | undefined): ComponentStyles | undefined {
  const next = put(components as Rules | undefined, [slot, selector, ...(state === "" ? [] : [state]), property], value);
  return isEmpty(next) ? undefined : (next as ComponentStyles);
}

export interface Change extends Place {
  property: string;
  value: ThemeValue;
}
/** 바꾼 것을 한 줄에 하나씩 펼친다. */
export function listStyles(components: ComponentStyles | undefined): Change[] {
  return Object.entries((components ?? {}) as Record<string, Record<string, StyleRule>>).flatMap(([slot, styles]) =>
    Object.entries(styles).flatMap(([selector, rule]) =>
      Object.entries(rule).flatMap(([key, value]) =>
        key.startsWith(":")
          ? Object.entries(value as Record<string, ThemeValue>).map(([property, inner]) => ({ slot, selector, state: key, property, value: inner }))
          : [{ slot, selector, state: "", property: key, value: value as ThemeValue }],
      ),
    ),
  );
}

const formatKey = (key: string) => (/^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key));
/** 객체를 사람이 쓴 것처럼 적는다. 값만 있는 짧은 객체는 한 줄에 둔다. */
function format(value: unknown, indent: string): string {
  if (Array.isArray(value)) return `[${value.map((item) => format(item, indent)).join(", ")}]`;
  if (typeof value !== "object" || value === null) return JSON.stringify(value);
  const entries = Object.entries(value).filter(([, item]) => item !== undefined);
  const isFlat = entries.every(([, item]) => typeof item !== "object" || Array.isArray(item));
  const line = `{ ${entries.map(([key, item]) => `${formatKey(key)}: ${format(item, indent)}`).join(", ")} }`;
  if (isFlat && indent.length + line.length <= 90) return line;
  const inner = `${indent}  `;
  return `{\n${entries.map(([key, item]) => `${inner}${formatKey(key)}: ${format(item, inner)},`).join("\n")}\n${indent}}`;
}

/** 붙여 넣어 바로 쓸 수 있는 테마 파일을 만든다. */
export function toCode({ base, input }: Draft, name: string): string {
  const { components, ...rest } = input as ThemeInput;
  const lines = Object.entries({ ...rest, components })
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `  ${key}: ${format(value, "  ")},`);
  return [
    'import { defineTheme } from "@thewrong/ui/theme";',
    ...(base !== "" ? [`import { ${base} } from "@thewrong/ui/themes";`] : []),
    "",
    "export default defineTheme({",
    `  name: "${name}",`,
    ...(base !== "" ? [`  extends: ${base},`] : []),
    ...lines,
    "});",
  ].join("\n");
}
