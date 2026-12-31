import { resolve } from "node:path";
import { ESLint, RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import { afterAll, describe, expect, it } from "vitest";
import plugin, { reword } from "./plugin.mjs";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;
RuleTester.afterAll = afterAll;

const tester = new RuleTester({ languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } } });
const run = (name, cases) => tester.run(name, plugin.rules[name], cases);
/** 복잡도가 `count`인 함수. */
const branchy = (name, count) => `function ${name}(a) { ${"if (a) a();".repeat(count - 1)} }`;
const FILE = resolve("a.ts");

const complexityOf = (names) => [{ max: 3, known: { "a.ts": names } }];
run("function-complexity", {
  valid: [
    { code: branchy("f", 3), filename: FILE, options: complexityOf({}) },
    { code: branchy("f", 6), filename: FILE, options: complexityOf({ "Function 'f'": [6] }) },
    { code: `${branchy("f", 6)} [() => { ${"if (a) a();".repeat(4)} }, () => { ${"if (a) a();".repeat(6)} }];`, filename: FILE, options: complexityOf({ "Function 'f'": [6], "Arrow function": [7, 5] }) },
  ],
  invalid: [
    { code: branchy("f", 4), filename: FILE, options: complexityOf({}), errors: [{ messageId: "tooComplex", data: { name: "Function 'f'", complexity: 4, max: 3 } }] },
    { code: branchy("f", 7), filename: FILE, options: complexityOf({ "Function 'f'": [6] }), errors: [{ messageId: "grew" }] },
    { code: branchy("f", 5), filename: FILE, options: complexityOf({ "Function 'f'": [6] }), errors: [{ messageId: "shrank" }] },
    { code: branchy("f", 2), filename: FILE, options: complexityOf({ "Function 'f'": [6] }), errors: [{ messageId: "gone" }] },
    // 적어 둔 함수가 있는 파일에 새로 더한 복잡한 함수도 잡는다.
    { code: branchy("f", 6) + branchy("g", 5), filename: FILE, options: complexityOf({ "Function 'f'": [6] }), errors: [{ messageId: "tooComplex" }] },
    // 다른 파일에 적어 둔 값은 쓰지 않는다.
    { code: branchy("f", 6), filename: resolve("b.ts"), options: complexityOf({ "Function 'f'": [6] }), errors: [{ messageId: "tooComplex" }] },
  ],
});

const lengthOf = (known) => [{ max: 3, known }];
run("file-length", {
  valid: [
    { code: "a;\nb;\nc;\n", filename: FILE, options: lengthOf({}) },
    { code: "a;\nb;\nc;\nd;\n", filename: FILE, options: lengthOf({ "a.ts": 4 }) },
  ],
  invalid: [
    { code: "a;\nb;\nc;\nd;\n", filename: FILE, options: lengthOf({}), errors: [{ messageId: "tooLong" }] },
    { code: "a;\nb;\nc;\nd;\ne;\n", filename: FILE, options: lengthOf({ "a.ts": 4 }), errors: [{ messageId: "grew" }] },
    { code: "a;\nb;\nc;\n", filename: FILE, options: lengthOf({ "a.ts": 4 }), errors: [{ messageId: "shrank" }] },
  ],
});

run("no-double-assertion", {
  valid: ["a as B;", "[1] as const;", "[1] as const as readonly number[];"],
  invalid: [
    { code: "a as unknown as B;", errors: [{ messageId: "double" }] },
    { code: "a as object as B;", errors: [{ messageId: "double" }] },
    { code: "a as unknown as C as B;", errors: [{ messageId: "double" }] },
    { code: "(a as unknown as B).c;", errors: [{ messageId: "double" }] },
  ],
});

run("no-silent-catch", {
  valid: [
    "try { a(); } catch (error) { throw new Error('b', { cause: error }); }",
    "try { a(); } catch { toast.error('실패'); }",
    "function f() { try { a(); } catch (error) { return { error }; } }",
    "function f() { try { a(); } catch { return { ok: false }; } }",
    "function f() { try { a(); } catch (error) { return error as Error; } }",
    "try { a(); } catch (error) { console.error(error); throw error; }",
    "try { a(); } catch (error) { if (b) throw error; }",
    "try { a(); } catch (error) { if (b) console.error(error); else report(error); }",
    "try { a(); } catch { /* 저장소가 막혀도 화면은 그린다. */ }",
    "function f() { try { a(); } catch {\n // 저장소가 막혀도 화면은 그린다.\n return false; } }",
    "a().catch((error) => report(error));",
    "a().catch(report);",
    "a()\n .then(() => 1)\n .catch(() => { /* 취소한 것이다. */ });",
    "a().then(() => undefined);",
    "a().then(b, (error) => report(error));",
    // 기다리지 않고 알리는 것도 알리는 것이다.
    "try { a(); } catch (error) { void report(error); }",
    "a().catch((error) => void report(error));",
    "a().catch((error) => { void showToast(error); });",
    "function f() { try { a(); } catch ({ message }) { return message; } }",
    "a().catch(({ message }) => message);",
    "function f() { try { a(); } catch (error) { const message = String(error); return message; } }",
    "function f() { try { a(); } catch { const result = { ok: false }; return result; } }",
    "function f() { try { a(); } catch (error) { let message = ''; if (b) message = error.message; return message; } }",
    "async function f() { try { a(); } catch { return await retry(); } }",
    "try { a(); } catch { failed = true; }",
    "try { a(); } catch { retries += 1; b++; }",
    "try { a(); } catch { delete cache[b]; }",
    "try { a(); } catch (error) { b && report(error); }",
    // 배열의 빈 칸에서 멈추지 않는다.
    "try { a(); } catch (error) { const [, code] = String(error).split(':'); report(code); }",
    "try { a(); } catch (error) { const { a: [, b] } = error; throw b; }",
    "a().catch((error) => { const [, b] = error; return b; });",
    "function f() { try { a(); } catch { return '실패'; } }",
    "function f() { try { a(); } catch { return `실패`; } }",
    "function f() { try { a(); } catch { return new Error(); } }",
    "a().catch(() => Promise.reject(b));",
    "a().catch((error) => Promise.resolve({ error }));",
    "try { a(); } catch (error) { switch (b) { case 1: report(error); } }",
  ],
  invalid: [
    "try { a(); } catch {}",
    "try { a(); } catch (error) { console.error(error); }",
    "try { a(); } catch (error) { void error; }",
    "try { a(); } catch (error) { if (b) console.error('c', error); else console.error(error); }",
    "try { a(); } catch (error) { if (b) { console.error(error); } }",
    "function f() { try { a(); } catch { return false; } }",
    "function f() { try { a(); } catch { return []; } }",
    "function f() { try { a(); } catch { return [] as string[]; } }",
    "function f() { try { a(); } catch { return {} satisfies B; } }",
    "function f() { try { a(); } catch { return fallback; } }",
    "for (const b of c) { try { a(); } catch { continue; } }",
    "try { a(); } catch (error) { const message = error instanceof Error ? error.message : String(error); console.error(message); }",
    "function f() { try { a(); } catch (error) { const message = String(error); console.error(message); return null; } }",
    "try { a(); } catch (error) { let message = ''; message = error.message; console.error(message); }",
    "try { a(); } catch (error) { b && console.error(error); }",
    "function f() { try { a(); } catch (error) { return isAbort(error) ? null : undefined; } }",
    "function f() { try { a(); } catch (error) { if (isAbort(error)) return null; return b.error; } }",
    "function f() { try { a(); } catch (error) { switch (error.name) { case 'b': return 1; default: return 2; } } }",
    "a().catch((error) => void error);",
    "try { a(); } catch (error) { const [, code] = error.args; console.error(code); }",
    "try { a(); } catch (error) { const message = error.toString(); window.console.error(message); }",
    "function f() { try { a(); } catch { return new Map(); } }",
    "a().catch(() => Promise.resolve());",
    "a().catch(() => Promise.resolve(null));",
    "function f() { try { a(); } catch { return ''; } }",
    "function f() { try { a(); } catch { return ``; } }",
    // 다른 규칙을 끄는 주석은 까닭이 아니다.
    "try { a(); } catch { /* eslint-disable-line no-empty */ }",
    "a().catch(() => {});",
    "a().catch(() => undefined);",
    "a().catch(() => [] as string[]);",
    "a().catch((error) => console.log(error));",
    "a().catch(function () { return null; });",
    "a().then(b, () => {});",
    // 콜백 밖의 주석은 까닭이 아니다.
    "a()\n // 저장한 뒤에 알린다\n .then(() => 1)\n .catch(() => {});",
    "a(b /* 주소 */).catch(() => {});",
  ].map((code) => ({ code, errors: [{ messageId: "silent" }] })),
});

run("one-statement-per-line", {
  valid: ["a();\nb();", "const f = () => { a(); };", "if (a) b();", "function f() { return 1; }", "switch (a) { case 1: b(); }"],
  invalid: ["a(); b();", "const f = () => { a(); b(); };", "if (a) {\n b();\n} c();", "switch (a) { case 1: b(); break; }"].map((code) => ({ code, errors: [{ messageId: "crowded" }] })),
});

run("no-nested-ternary", { valid: ["a ? b : c;"], invalid: [{ code: "a ? b : c ? d : e;", errors: [{ message: /표\(`Record`\)/ }] }] });
run("no-non-null-assertion", { valid: ["a?.b;"], invalid: [{ code: "a!;", errors: [{ message: /우겼습니다/ }] }] });

describe("저장소의 설정", () => {
  const eslint = new ESLint({ cwd: resolve(import.meta.dirname, "../..") });
  const lint = async (code, filePath) => (await eslint.lintText(code, { filePath }))[0].messages.map(({ ruleId }) => ruleId);
  const bad = `export const a = (b: number) => (b ? 1 : b > 1 ? 2 : 3);\nexport const c = (d?: string) => d!.length; void 0;\nexport const e = a as unknown as string;\ntry { a(1); } catch {}\n${branchy("f", 16).replace("(a)", "(a: () => void)")}\nf(() => {});\n${"\n".repeat(800)}`;
  const LOCAL = Object.keys(plugin.rules).map((name) => `local/${name}`).sort();

  it("규칙이 모두 src와 site의 새 파일에 걸린다", async () => {
    for (const path of ["src/components/new/New.tsx", "src/hooks/useNew.ts", "site/New.tsx"]) expect([...new Set(await lint(bad, path))].sort(), path).toEqual(LOCAL);
  });

  it("스토리, 테스트, 예제에는 걸리지 않는다", async () => {
    for (const path of ["src/components/new/New.stories.tsx", "src/components/new/New.test.ts", "src/components/new/examples/basic.tsx"])
      expect((await lint(bad, path)).filter((id) => id.startsWith("local/")), path).toEqual([]);
  });
});

it("없는 문구를 바꾸려 하면 멈춘다", () => {
  expect(() => reword(plugin.rules["file-length"], { typo: "" })).toThrow("typo");
});
