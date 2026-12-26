import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { BASE_COLORS, THEME_TOKENS, TOKEN_ALIASES } from "./tokens";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const semantic = read("src/styles/semantic.css").replace(/\/\*[\s\S]*?\*\//g, "");
const block = (selector: string) => {
  const start = semantic.indexOf(`${selector} {`);
  return new Map(
    [...semantic.slice(start, semantic.indexOf("\n}", start)).matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(
      ([, name, value]) => [name!, value!.trim()],
    ),
  );
};
// :root는 `initial`로 비워 둔 토큰이 사는 곳이다. 그림자의 원본도 여기 있다.
const root = new Map([...semantic.matchAll(/\n:root \{([^}]*)\}/g)].flatMap(([, body]) => [...body!.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [name!, value!.trim()] as const)));
const light = new Map([...block("@theme"), ...root]);
const dark = block(".dark");

// 겹치는 순서와 애니메이션 이름은 라이브러리 안의 약속이고, --shadow-*는 빌드할 때 --shadow-*-src로 굳는다.
const isInternal = (name: string) => /^--(z-|animate-|shadow-(?!.*-src$))/.test(name);

describe("테마 토큰 목록", () => {
  it("페이지의 기본 글꼴은 Tailwind의 목록이 아니라 우리 토큰을 따른다", () => {
    expect(read("src/styles/index.css")).toMatch(/@theme \{\s*--font-sans: var\(--p-font-family-sans\);/);
  });

  it("semantic.css의 토큰과 같다", () => {
    const names = [...new Set([...light.keys(), ...dark.keys()])].filter((name) => !isInternal(name));
    expect([...THEME_TOKENS].sort()).toEqual(names.sort());
  });

  it("대비 검사에 쓰는 기본값은 검증된 테마 값과 같다", () => {
    const values = JSON.parse(read("tests/fixtures/theme-values.json")).default;
    for (const mode of ["light", "dark"] as const)
      for (const [name, value] of Object.entries(BASE_COLORS[mode])) expect(values[mode][name] ?? value, `${mode} ${name}`).toBe(value);
    expect(Object.keys(BASE_COLORS.dark)).toEqual(Object.keys(BASE_COLORS.light));
  });

  it("다른 토큰을 그대로 따르는 토큰을 빠짐없이 안다", () => {
    const aliases = (tokens: Map<string, string>) =>
      [...tokens].flatMap(([alias, value]) => {
        const source = value.match(/^var\((--(?!p-)[\w-]+)\)$/)?.[1];
        return source && !isInternal(alias) ? [`${alias} <- ${source}`] : [];
      });
    const known = (mode: "light" | "dark") =>
      TOKEN_ALIASES.filter((entry) => entry.mode === undefined || entry.mode === mode).map(({ alias, source }) => `${alias} <- ${source}`);
    expect(known("light").sort()).toEqual(aliases(light).sort());
    expect(known("dark")).toEqual(expect.arrayContaining(aliases(dark)));
  });
});
