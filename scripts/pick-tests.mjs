#!/usr/bin/env node
/**
 * 고치는 동안 바뀐 파일에 걸린 테스트만 돌린다. 테스트 전체는 PR을 열 때와 초안을 풀 때 GitHub이 돌린다.
 *
 * 사용: npm run test:changed -- [기준 커밋]
 *   기준을 적지 않으면 GitHub에 올린 곳(없으면 origin/main에서 갈라진 곳)과 비교한다. 커밋하지 않은 변경도 본다.
 *
 * 테마 하나의 파일만 바뀌었으면 그 테마를 그리지 않는 브라우저 테스트를 뺀다. 그 밖의 파일이 바뀌었으면 전체를 돌린다.
 * 브라우저 테스트는 src를 서버로 불러와 import로 이어지지 않으므로 `vitest related`로는 고를 수 없다.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const TEST = /\.test\.(ts|mjs)$/;
const hasWord = (text, word) => new RegExp(`\\b${word}\\b`).test(text);

/** `src/themes/index.ts`가 제 파일에서 가져와 내보내는 테마. */
export const readThemes = (index) => [...index.matchAll(/export \{ ([\w-]+) \} from "\.\/\1"/g)].map(([, name]) => name);

/** 그 테마만 쓰는 파일이면 테마의 이름. */
export function findTheme(path, themes) {
  return themes.find((name) => new RegExp(`^(src/themes/(fonts/)?|tests/fixtures/|scripts/qa/|scripts/draw-)${name}[-./]`).test(path));
}

/** 테스트와, 그 테스트가 불러오는 도구와 화면(`tests/fixtures/`)의 경로. */
function followFiles(test, files) {
  const found = new Set([test]);
  for (const path of found) {
    const next = [
      ...[...files[path].matchAll(/from "(\.[^"]+)"/g)].map(([, target]) => posix.join(posix.dirname(path), target)),
      ...[...files[path].matchAll(/tests\/fixtures\/([\w-]+)\.html/g)].map(([, name]) => `tests/fixtures/${name}`),
    ];
    for (const target of next) for (const name of [target, `${target}.tsx`, `${target}.ts`]) if (name in files) found.add(name);
  }
  return [...found];
}

/** 화면을 띄우지 않는 테스트는 무엇을 보는지 알 수 없어 늘 넣는다. 띄우는 테스트는 그 화면이나 테스트에 테마의 이름이 있거나, 모든 테마를 불러올 때 넣는다. */
function isAbout(test, theme, files) {
  const paths = followFiles(test, files);
  if (!paths.some((path) => path.startsWith("tests/fixtures/"))) return true;
  return paths.some((path) => hasWord(path, theme) || hasWord(files[path], theme) || /\* as \w+ from "@\/themes"/.test(files[path]));
}

/**
 * 돌릴 테스트를 고른다. 전체를 돌려야 하면 `all`에 그 까닭이 된 파일을 담는다.
 * @param {string[]} changed 바뀐 파일
 * @param {Record<string, string>} files 테스트, 테스트가 쓰는 도구와 화면의 경로와 내용
 * @param {string[]} themes 제 파일이 있는 테마
 */
export function pickTests(changed, files, themes) {
  const picked = new Set();
  const all = [];
  for (const path of changed) {
    if (path.endsWith(".md") || path.startsWith("docs/")) continue;
    const theme = findTheme(path, themes);
    if (TEST.test(path)) { if (path in files) picked.add(path); }
    else if (!theme) all.push(path);
    if (theme) for (const test of Object.keys(files)) if (TEST.test(test) && isAbout(test, theme, files)) picked.add(test);
  }
  return { all, picked: [...picked].sort() };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const root = resolve(import.meta.dirname, "..");
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  const lines = (...args) => git(...args).split("\n").filter(Boolean);
  const findBase = () => {
    try { return git("rev-parse", "--verify", "@{upstream}"); } catch { return git("merge-base", "origin/main", "HEAD"); }
  };
  const base = process.argv[2] ? git("rev-parse", "--verify", `${process.argv[2]}^{commit}`) : findBase();
  // 이름을 바꾼 파일은 지운 것과 더한 것으로 나눠, 옛 자리도 바뀐 파일로 센다.
  const changed = [...new Set([...lines("diff", "--name-only", "--no-renames", base), ...lines("ls-files", "--others", "--exclude-standard")])];
  const files = Object.fromEntries(lines("ls-files", "--cached", "--others", "--exclude-standard")
    .filter((path) => (TEST.test(path) || /^(scripts|tests\/fixtures)\/.*\.(mjs|tsx?)$/.test(path)) && existsSync(resolve(root, path)))
    .map((path) => [path, readFileSync(resolve(root, path), "utf8")]));

  const { all, picked } = pickTests(changed, files, readThemes(readFileSync(resolve(root, "src/themes/index.ts"), "utf8")));
  console.log(`${base.slice(0, 7)}과 비교해 파일 ${changed.length}개가 바뀌었습니다.`);
  if (all.length === 0 && picked.length === 0) console.log("돌릴 테스트가 없습니다.");
  else {
    if (all.length > 0) console.log(`여러 테마가 함께 쓰는 파일이 바뀌어 전체를 돌립니다: ${all.slice(0, 5).join(", ")}${all.length > 5 ? ` 등 ${all.length}개` : ""}`);
    else console.log(`테스트 ${picked.length}개를 돌립니다. 브라우저 테스트: ${picked.filter((path) => path.startsWith("scripts/qa/")).join(", ") || "없음"}`);
    const { status } = spawnSync("npx", ["vitest", "run", "--project", "unit", ...(all.length > 0 ? [] : picked)], { cwd: root, stdio: "inherit" });
    process.exitCode = status ?? 1;
  }
}
