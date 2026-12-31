import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, expect, it } from "vitest";
import { findRecordProblems } from "./check-records.mjs";

const roots = [];
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }); });

function check({ suppressions = {}, limits = {}, source = "", path: sourcePath = "src/a.ts" }) {
  const root = mkdtempSync(join(tmpdir(), "records-"));
  roots.push(root);
  const files = { "eslint-suppressions.json": JSON.stringify(suppressions), "scripts/lint/limits.json": JSON.stringify({ complexity: {}, lines: {}, ...limits }), "src/a.ts": "", [sourcePath]: source };
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return findRecordProblems(root);
}

it("이 저장소는 통과한다", () => {
  expect(findRecordProblems()).toEqual([]);
});

it("없는 파일의 기록을 알린다", () => {
  expect(check({ suppressions: { "src/a.ts": {} }, limits: { lines: { "src/a.ts": 900 } } })).toEqual([]);
  expect(check({ suppressions: { "src/gone.ts": {} } })).toEqual([expect.stringMatching(/^eslint-suppressions\.json.*src\/gone\.ts.*경로만.*--prune-suppressions/)]);
  expect(check({ limits: { complexity: { "src/gone.ts": {} } } })).toEqual([expect.stringMatching(/limits\.json.*src\/gone\.ts.*경로만/)]);
  expect(check({ limits: { lines: { "src/gone.ts": 900 } } })).toEqual([expect.stringMatching(/limits\.json.*src\/gone\.ts.*경로만/)]);
});

it("이 저장소의 규칙을 끄는 주석을 알린다", () => {
  for (const source of ["/* eslint-disable */", "// eslint-disable-next-line", "a!; // eslint-disable-line -- 까닭", "// eslint-disable-next-line no-empty, local/no-silent-catch", "/* eslint-disable no-empty,\n local/no-silent-catch */", '/* eslint local/no-silent-catch: "off", local/file-length: 0 */'])
    expect(check({ source }), source).toEqual([expect.stringContaining("src/a.ts")]);
  for (const source of ["// eslint-disable-next-line react-hooks/exhaustive-deps -- 한 번만 돈다.", "/* eslint-disable no-empty */", "// eslint-disable-next-line를 쓰지 않는다", 'const a = "/* eslint-disable */";', "/* eslint no-empty: 0 */"])
    expect(check({ source }), source).toEqual([]);
});

it("규칙이 걸리지 않는 스토리, 테스트, 예제는 보지 않는다", () => {
  for (const path of ["src/components/a/A.stories.tsx", "src/lib/a.test.ts", "src/components/a/examples/basic.tsx"]) expect(check({ path, source: "/* eslint-disable */" }), path).toEqual([]);
  expect(check({ path: "site/a.tsx", source: "/* eslint-disable */" })).toEqual([expect.stringContaining("site/a.tsx:1")]);
});
