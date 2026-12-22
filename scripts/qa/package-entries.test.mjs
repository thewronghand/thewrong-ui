import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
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
