#!/usr/bin/env node
/**
 * ESLint가 알려 주지 않는 구멍을 막는다.
 *
 * 사용: npm run check:lint-records
 *
 * - 지우거나 이름을 바꾼 파일의 기록. 남겨 두면 같은 이름의 새 파일이 그만큼 어겨도 통과한다.
 * - 이 저장소의 규칙(`local/`)을 끄는 주석. 이름을 적지 않고 모두 끄는 주석도 같다.
 */
import { existsSync, globSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(import.meta.dirname, "../..");
const DISABLE = /(?:\/\/|\/\*)\s*eslint-disable(?:-next-line|-line)?(?![\w-])([^\n]*)/g;

/** 규칙을 끄는 주석이 `local/`의 규칙까지 끄는지. 까닭은 `--` 뒤에 적는다. */
function turnsOff(rest) {
  const names = rest.split("--")[0].split("*/")[0].trim();
  return names === "" || names.includes("local/");
}

export function findRecordProblems(root = ROOT) {
  const read = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));
  const { complexity, lines } = read("scripts/lint/limits.json");
  const isGone = (path) => !existsSync(join(root, path));
  const sources = globSync("{src,site}/**/*.{ts,tsx}", { cwd: root }).map((path) => path.replaceAll("\\", "/"));
  return [
    ...Object.keys(read("eslint-suppressions.json")).filter(isGone).map((path) => `eslint-suppressions.json에 없는 파일이 적혀 있습니다: ${path}. \`npm run lint -- --prune-suppressions\`로 지우세요.`),
    ...[...new Set([...Object.keys(complexity), ...Object.keys(lines)])].filter(isGone).map((path) => `scripts/lint/limits.json에 없는 파일이 적혀 있습니다: ${path}. 그 줄을 지우세요.`),
    ...sources.flatMap((path) => [...readFileSync(join(root, path), "utf8").matchAll(DISABLE)].filter(([, rest]) => turnsOff(rest)).map(([comment]) =>
      `${path}: 이 저장소의 규칙을 끕니다(\`${comment.trim()}\`). 끄지 말고 코드를 고치세요. 다른 규칙만 끄려면 그 이름을 적으세요.`)),
  ];
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const problems = findRecordProblems();
  for (const problem of problems) console.error(`✗ ${problem}`);
  if (problems.length > 0) process.exitCode = 1;
  else console.log("[check:lint-records] 통과");
}
