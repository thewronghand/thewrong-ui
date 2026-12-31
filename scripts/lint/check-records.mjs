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
import tseslint from "typescript-eslint";
import { SCOPE } from "./plugin.mjs";

const ROOT = resolve(import.meta.dirname, "../..");
const RENAMED = "파일 이름을 바꾼 것이면 값은 그대로 두고 경로만 새 이름으로 고치고, 지운 것이면";

/** 주석이 이 저장소의 규칙을 끄는지. `eslint-disable`류는 이름을 적지 않으면 모두 끄고, `eslint <규칙>: off`는 적은 것만 끈다. 까닭은 `--` 뒤에 적는다. */
function turnsOff({ value }) {
  const [, disable, rest] = /^\s*eslint(-disable(?:-next-line|-line)?)?(?=\s|$)([\s\S]*)/.exec(value) ?? [];
  if (rest === undefined) return false;
  const names = rest.split(/\s--/)[0].trim();
  return names.includes("local/") || (disable !== undefined && names === "");
}

function findDisabling(path, text) {
  // 주석이 없는 파일은 읽어 나누지 않는다.
  if (!text.includes("eslint")) return [];
  const { ast } = tseslint.parser.parseForESLint(text, { comment: true, loc: true, range: true, ecmaFeatures: { jsx: path.endsWith("x") } });
  return ast.comments.filter(turnsOff).map(({ value, loc }) =>
    `${path}:${loc.start.line} 이 저장소의 규칙을 끕니다(\`${value.trim()}\`). 끄지 말고 코드를 고치세요. 다른 규칙만 끄려면 그 이름을 적으세요.`);
}

export function findRecordProblems(root = ROOT) {
  const read = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));
  const { complexity, lines } = read("scripts/lint/limits.json");
  const isGone = (path) => !existsSync(join(root, path));
  const sources = globSync(SCOPE.files, { cwd: root, exclude: SCOPE.ignores }).map((path) => path.replaceAll("\\", "/"));
  return [
    ...Object.keys(read("eslint-suppressions.json")).filter(isGone).map((path) => `eslint-suppressions.json에 없는 파일이 적혀 있습니다: ${path}. ${RENAMED} \`npm run lint -- --prune-suppressions\`로 지우세요.`),
    ...[...new Set([...Object.keys(complexity), ...Object.keys(lines)])].filter(isGone).map((path) => `scripts/lint/limits.json에 없는 파일이 적혀 있습니다: ${path}. ${RENAMED} 그 줄을 지우세요.`),
    ...sources.flatMap((path) => findDisabling(path, readFileSync(join(root, path), "utf8"))),
  ];
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const problems = findRecordProblems();
  for (const problem of problems) console.error(`✗ ${problem}`);
  if (problems.length > 0) process.exitCode = 1;
  else console.log("[check:lint-records] 통과");
}
