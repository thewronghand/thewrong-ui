import { execFileSync, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import ts from "typescript";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const root = process.cwd();
const readJson = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));
const { exports: packageExports, peerDependenciesMeta } = readJson("package.json");
const { entries } = readJson("docs/manifest.json");
const optionalPeers = Object.keys(peerDependenciesMeta);
let dist;

/** `@thewrong/ui/button`이 가리키는 빌드 파일. 정확한 경로가 와일드카드보다 먼저다. */
function resolveEntry(name, condition) {
  const target = packageExports[`./${name}`] ?? packageExports["./*"];
  return join(dist, target[condition].replace("./dist/", "").replace("*", name));
}

function collectImports(file, seen = new Set(), external = new Set()) {
  if (seen.has(file)) return external;
  seen.add(file);
  for (const [, specifier] of readFileSync(file, "utf8").matchAll(/^\s*(?:import|export)\b[^"';]*["']([^"']+)["']/gm)) {
    if (specifier.startsWith(".")) collectImports(resolve(dirname(file), specifier), seen, external);
    else external.add(specifier);
  }
  return external;
}

beforeAll(() => {
  dist = mkdtempSync(join(tmpdir(), "thewrong-ui-dist-"));
  execFileSync(process.execPath, [join(root, "node_modules/vite/bin/vite.js"), "build", "--outDir", dist, "--emptyOutDir", "--logLevel", "error"], { cwd: root, stdio: "pipe" });
}, 120000);

afterAll(() => rmSync(dist, { recursive: true, force: true }));

describe("빌드한 진입점", () => {
  it("문서에 적힌 경로가 모두 있고, 적힌 패키지만 불러온다", () => {
    for (const { name, peers } of entries) {
      for (const condition of ["types", "import", "require"])
        expect(existsSync(resolveEntry(name, condition)), `${name} ${condition}`).toBe(true);
      const external = [...collectImports(resolveEntry(name, "import"))];
      const actual = optionalPeers.filter((peer) => external.some((item) => item === peer || item.startsWith(`${peer}/`)));
      expect(actual, name).toEqual(peers);
    }
  });

  it("완성된 테마를 CSS와 객체로 함께 낸다", () => {
    const files = readdirSync(join(dist, "themes")).filter((file) => file.endsWith(".css")).map((file) => file.slice(0, -4));
    const names = files.filter((file) => !file.endsWith("-fonts"));
    const declared = [...readFileSync(join(dist, "themes/index.d.ts"), "utf8").matchAll(/export (?:declare const|\{) (\w+)/g)].map(([, name]) => name);
    expect(names.sort()).toEqual(declared.sort());
    expect(readFileSync(join(dist, "themes/carrot.css"), "utf8")).toContain('[data-theme="carrot"][data-theme],');

    // 글꼴 CSS가 가리키는 패키지와 파일이 실제로 있고, 테마가 그 글꼴 이름을 쓴다.
    const require = createRequire(import.meta.url);
    for (const file of files.filter((item) => item.endsWith("-fonts"))) {
      const theme = file.replace("-fonts", "");
      expect(names).toContain(theme);
      const imports = [...readFileSync(join(dist, `themes/${file}.css`), "utf8").matchAll(/@import "([^"]+)"/g)].map(([, path]) => path);
      expect(imports.length, file).toBeGreaterThan(0);
      for (const path of imports) {
        // 상대 경로는 우리가 함께 내는 글꼴이다. 글꼴 파일까지 빌드에 들어갔는지 본다.
        const source = path.startsWith(".") ? join(dist, "themes", path) : require.resolve(path);
        const css = readFileSync(source, "utf8");
        for (const [, url] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) expect(existsSync(join(dirname(source), url)), url).toBe(true);
        const family = css.match(/font-family: ['"]([^'"]+)['"]/)[1];
        expect(readFileSync(join(dist, `themes/${theme}.css`), "utf8"), path).toContain(`"${family}"`);
      }
    }
  });

  it("훅을 쓰는 모듈에는 use client가 있고 진입점과 순수 함수에는 없다", () => {
    // 함께 묶은 외부 모듈은 클라이언트 모듈만 불러오므로 지시어가 필요 없다.
    const files = readdirSync(dist, { recursive: true }).filter(
      (file) => file.endsWith(".esm.js") && !file.startsWith("node_modules"),
    );
    const hasDirective = (file) => /^"use client";/.test(readFileSync(join(dist, file), "utf8"));
    const usesClient = files.filter((file) =>
      /import\s*\{[^}]*\b(use[A-Z]\w*|createContext)\b[^}]*\}\s*from\s*"react"/.test(readFileSync(join(dist, file), "utf8")),
    );
    expect(usesClient.length).toBeGreaterThan(30);
    expect(usesClient.filter((file) => !hasDirective(file))).toEqual([]);
    expect(files.filter((file) => /(^|\/)index\.esm\.js$/.test(file) && hasDirective(file))).toEqual([]);
    // 함수가 든 글을 서버 컴포넌트가 LocaleProvider에 넘길 수 있어야 한다.
    expect(["locale/en.esm.js", "locale/ko.esm.js"].filter((file) => !hasDirective(file))).toEqual([]);
  });
});

describe("theme 명령", () => {
  let project;
  const run = (...args) =>
    spawnSync(process.execPath, [join(project, "node_modules/@thewrong/ui/bin/cli.mjs"), "theme", ...args], { cwd: project, encoding: "utf8" });

  beforeAll(() => {
    // 설치된 패키지와 같은 배치를 만든다.
    project = mkdtempSync(join(tmpdir(), "thewrong-ui-theme-"));
    const installed = join(project, "node_modules/@thewrong/ui");
    mkdirSync(installed, { recursive: true });
    cpSync(join(root, "bin"), join(installed, "bin"), { recursive: true });
    cpSync(join(root, "docs/manifest.json"), join(installed, "docs/manifest.json"));
    cpSync(join(root, "package.json"), join(installed, "package.json"));
    symlinkSync(dist, join(installed, "dist"));
  });
  afterAll(() => rmSync(project, { recursive: true, force: true }));

  it("테마 파일을 읽어 CSS로 저장하고 읽기 어려운 색을 알려 준다", () => {
    writeFileSync(
      join(project, "theme.mjs"),
      `import { defineTheme } from "@thewrong/ui/theme";
export default defineTheme({ name: "butter", accent: "#ffd54a", tokens: { "--color-fg-on-primary": "#ffffff" } });`,
    );
    const { status, stdout, stderr } = run("--out", "butter.css");
    expect(stderr).toContain("--color-fg-on-primary / --color-primary 대비가");
    expect(stdout).toContain('<html data-theme="butter">');
    expect(status).toBe(0);
    expect(readFileSync(join(project, "butter.css"), "utf8")).toContain('[data-theme="butter"][data-theme],');
  });

  it("더한 variant의 타입을 만들어 앱의 타입 검사가 그 이름만 받아들인다", () => {
    writeFileSync(
      join(project, "brand.mjs"),
      `import { defineTheme } from "@thewrong/ui/theme";
export default defineTheme({ variants: { button: { brand: { backgroundColor: "#112233" } }, badge: { vip: { color: "#112233" } } } });`,
    );
    expect(run("brand.mjs", "--out", "brand.css").stdout).toContain("brand-variants.d.ts");
    const app = join(project, "app.tsx");
    writeFileSync(
      app,
      `import { Badge, Button } from "@thewrong/ui";
import { Card } from "@thewrong/ui/card";
export const ok = [<Button variant="brand">가</Button>, <Button variant="primary">가</Button>, <Badge color="vip">가</Badge>, <Card variant="filled" />];
// @ts-expect-error 테마에 없는 이름
export const typo = <Button variant="brnad">가</Button>;
// @ts-expect-error Card에는 더하지 않은 이름
export const other = <Card variant="brand" />;`,
    );
    const program = ts.createProgram([app, join(project, "brand-variants.d.ts")], {
      strict: true,
      noEmit: true,
      skipLibCheck: true,
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      target: ts.ScriptTarget.ES2022,
      preserveSymlinks: true,
      types: [],
      paths: { "*": [join(root, "node_modules/@types/*"), join(root, "node_modules/*")] },
    });
    expect(ts.getPreEmitDiagnostics(program).map((item) => ts.flattenDiagnosticMessageText(item.messageText, "\n"))).toEqual([]);
  }, 60000);

  it("강조색만 줘도 만들고, 잘못 쓰면 고칠 방법을 알리며 파일을 남기지 않는다", () => {
    expect(run("--accent", "#2563eb").status).toBe(0);
    expect(readFileSync(join(project, "theme.css"), "utf8")).toMatch(/^:root,[^{]*\{\n[^}]*--color-primary: #2563eb;/m);

    writeFileSync(join(project, "wrong.mjs"), 'export default { components: { buton: {} } };');
    for (const [args, message] of [
      [["wrong.mjs", "--out", "wrong.css"], '"button"를 쓰려던 것인가요?'],
      [["--accent", "gold", "--out", "wrong.css"], "#ffd54a"],
      [["없음.mjs", "--out", "wrong.css"], "파일이 없습니다"],
    ]) {
      const { status, stderr } = run(...args);
      expect(status).toBe(1);
      expect(stderr).toContain(message);
      expect(stderr).not.toContain("    at ");
    }
    expect(existsSync(join(project, "wrong.css"))).toBe(false);
  });
});
