import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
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
export default defineTheme({ name: "honey", accent: "#ffd54a", tokens: { "--color-fg-on-primary": "#ffffff" } });`,
    );
    const { status, stdout, stderr } = run("--out", "honey.css");
    expect(stderr).toContain("--color-fg-on-primary / --color-primary 대비가");
    expect(stdout).toContain('<html data-theme="honey">');
    expect(status).toBe(0);
    expect(readFileSync(join(project, "honey.css"), "utf8")).toContain('[data-theme="honey"] {');
  });

  it("강조색만 줘도 만들고, 잘못 쓰면 고칠 방법을 알리며 파일을 남기지 않는다", () => {
    expect(run("--accent", "#2563eb").status).toBe(0);
    expect(readFileSync(join(project, "theme.css"), "utf8")).toMatch(/^:root \{\n[^}]*--color-primary: #2563eb;/m);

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
