import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, expect, it } from "vitest";
import { compare, findBadImports } from "./check-imports.mjs";

const roots = [];
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });

async function check(files) {
  const root = mkdtempSync(join(tmpdir(), "imports-"));
  roots.push(root);
  const all = { "tsconfig.json": JSON.stringify({ compilerOptions: { module: "esnext", moduleResolution: "bundler", jsx: "react-jsx", paths: { "@/*": ["./src/*"] } } }), ...files };
  for (const [path, text] of Object.entries(all)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  const { found, unresolved } = await findBadImports(root);
  return { found: Object.fromEntries(Object.entries(found).filter(([, lines]) => lines.length > 0)), unresolved };
}

const BUTTON = { "src/components/button/index.ts": 'export { a } from "./utils";', "src/components/button/utils.ts": "export const a = 1;" };

it("index.ts와 _shared로 가져오면 통과한다", async () => {
  const { found, unresolved } = await check({
    ...BUTTON,
    "src/components/_shared/slot.ts": "export const slot = 1;",
    "src/components/card/Card.tsx": 'import { a } from "@/components/button"; import { slot } from "@/components/_shared/slot"; import { b } from "./b"; export const c = [a, slot, b];',
    "src/components/card/b.ts": "export const b = 1;",
  });
  expect({ found, unresolved }).toEqual({ found: {}, unresolved: [] });
});

it("다른 컴포넌트의 내부 파일을 가져오면 잡는다", async () => {
  const text = 'import { a } from "@/components/button/utils"; export const c = a;';
  const { found } = await check({ ...BUTTON, "src/components/card/Card.tsx": text, "src/components/card/Card.stories.tsx": text, "src/components/card/examples/basic.tsx": text });
  expect(found).toEqual({ "into-internals": ["src/components/card/Card.tsx -> src/components/button/utils.ts"] });
});

it("바탕이 되는 폴더와 _shared가 위를 가져오면 잡는다", async () => {
  const text = 'import { a } from "@/components/button"; export const c = a;';
  const { found } = await check({
    ...BUTTON,
    "src/hooks/useA.ts": text,
    "src/components/_shared/a.ts": text,
    "src/themes/index.ts": "export const t = 1;",
    "src/theme/a.ts": 'import type { t } from "@/themes"; export type T = typeof t;',
  });
  expect(found).toEqual({
    "to-themes": ["src/theme/a.ts -> src/themes/index.ts"],
    "base-to-component": ["src/hooks/useA.ts -> src/components/button/index.ts"],
    "shared-to-component": ["src/components/_shared/a.ts -> src/components/button/index.ts"],
  });
});

it("새 폴더와 테마에서 컴포넌트의 내부 파일을 가져오거나, src 밖을 가져와도 잡는다", async () => {
  const { found } = await check({
    ...BUTTON,
    "src/themes/a.ts": 'import { a } from "@/components/button/utils"; export const b = a;',
    "src/new/a.ts": 'import { a } from "@/components/button/utils"; import { b } from "@/themes/a"; import { readFileSync } from "node:fs"; export const c = [a, b, readFileSync];',
    "src/index.ts": 'export * from "./components/button";',
    "site/route.ts": "export const r = 1;",
    "src/lib/a.ts": 'import { r } from "../../site/route"; export const b = r;',
  });
  expect(found).toEqual({
    "to-themes": ["src/new/a.ts -> src/themes/a.ts"],
    "out-of-src": ["src/lib/a.ts -> site/route.ts"],
    "into-internals": expect.arrayContaining(["src/new/a.ts -> src/components/button/utils.ts", "src/themes/a.ts -> src/components/button/utils.ts"]),
  });
});

it("사이트도 본다. 공개 경로로 가져오면 통과한다", async () => {
  const { found } = await check({
    ...BUTTON,
    "site/good.ts": 'import { a } from "@/components/button"; export const b = a;',
    "site/a.ts": 'import { a } from "@/components/button/utils"; import { slot } from "@/components/_shared/slot"; import { b } from "./b"; export const c = () => [a, slot, b];',
    "src/components/_shared/slot.ts": "export const slot = 1;",
    "site/a.test.ts": 'import { a } from "@/components/button/utils"; import { slot } from "@/components/_shared/slot"; export const c = [a, slot];',
    "site/b.ts": 'import { c } from "./a"; export const b = () => c;',
  });
  expect(found).toEqual({ cycle: expect.arrayContaining(["site/a.ts -> site/b.ts -> site/a.ts"]), "site-to-internals": expect.toSatisfy((lines) => lines.sort().join() === "site/a.ts -> src/components/_shared/slot.ts,site/a.ts -> src/components/button/utils.ts") });
});

it("실행할 때 도는 고리는 잡고, 타입만 도는 고리는 넘긴다", async () => {
  const b = 'import { a } from "./a"; export const b = () => a;';
  const running = await check({ "src/lib/a.ts": 'import { b } from "./b"; export const a = () => b;', "src/lib/b.ts": b });
  expect(running.found.cycle).toContain("src/lib/a.ts -> src/lib/b.ts -> src/lib/a.ts");
  const typed = await check({ "src/lib/a.ts": 'import type { b } from "./b"; export const a = (c: typeof b) => c;', "src/lib/b.ts": b });
  expect(typed.found).toEqual({});
});

it("풀지 못한 별칭을 알린다", async () => {
  expect((await check({ "src/lib/a.ts": 'import { b } from "@/lib/none"; export const a = b;' })).unresolved).toEqual(["src/lib/a.ts -> @/lib/none"]);
});

it("새로 생긴 것과 이제 없는 것을 나눈다", () => {
  const found = { cycle: [], "to-themes": [], "out-of-src": [], "base-to-component": ["a -> b", "c -> d"], "shared-to-component": [], "into-internals": [], "site-to-internals": [] };
  const result = compare(found, { "base-to-component": ["a -> b", "e -> f"] }).find(({ name }) => name === "base-to-component");
  expect(result).toMatchObject({ added: ["c -> d"], gone: ["e -> f"] });
});
