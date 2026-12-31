#!/usr/bin/env node
/**
 * src와 site의 의존 방향을 본다. 파일 하나만 보는 ESLint로는 알 수 없는 것이다.
 *
 * 사용: npm run check:imports
 *
 * 전부터 있던 것은 `scripts/import-baseline.json`에 규칙별로 적혀 있다. 새로 더하지 않고, 고쳤으면 그 줄을 지운다.
 */
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cruise } from "dependency-cruiser";
import extractTSConfig from "dependency-cruiser/config-utl/extract-ts-config";

const ROOT = resolve(import.meta.dirname, "..");
const BASELINE = "scripts/import-baseline.json";
/** 스토리, 테스트, 예제는 앱처럼 무엇이든 가져온다. */
const DEMO = String.raw`(\.stories\.|\.test\.|/examples/)`;

const RULES = [
  {
    name: "cycle",
    comment: "서로를 가져와 돌고 돕니다. 먼저 읽힌 쪽이 아직 비어 있는 값을 받을 수 있습니다. 함께 쓰는 것을 셋째 파일로 옮기세요.",
    from: { pathNot: DEMO },
    // 타입만 주고받는 고리는 실행할 때 남지 않는다.
    to: { circular: true, viaOnly: { dependencyTypesNot: ["type-only"] } },
  },
  {
    name: "to-themes",
    comment: "공용 코드가 완성된 테마를 가져옵니다. 테마를 쓰지 않는 앱에도 테마가 딸려 갑니다. 토큰이나 이름표의 상태로 알리고, 모양은 테마가 정하게 하세요.",
    from: { path: "^src/", pathNot: [DEMO, "^src/themes/"] },
    to: { path: "^src/themes/" },
  },
  {
    name: "out-of-src",
    comment: "배포되는 코드가 src 밖의 파일을 가져옵니다. 소개 사이트나 도구가 패키지에 딸려 갑니다. 함께 쓰는 것을 src로 옮기세요.",
    from: { path: "^src/", pathNot: DEMO },
    to: { path: "^(?!src/)", pathNot: "node_modules/", couldNotResolve: false, dependencyTypesNot: ["core"] },
  },
  {
    name: "base-to-component",
    comment: "바탕이 되는 폴더가 컴포넌트를 가져옵니다. 훅 하나만 써도 컴포넌트가 딸려 갑니다. 함께 쓰는 것을 hooks나 lib로 내리세요.",
    from: { path: "^src/(hooks|lib|locale|theme)/", pathNot: DEMO },
    to: { path: "^src/components/" },
  },
  {
    name: "shared-to-component",
    comment: "_shared가 컴포넌트 하나를 가져옵니다. _shared를 쓰는 모든 컴포넌트에 그것이 딸려 갑니다. 필요한 부분을 _shared로 옮기거나 prop으로 받으세요.",
    from: { path: "^src/components/_shared/", pathNot: DEMO },
    to: { path: "^src/components/", pathNot: "^src/components/_shared/" },
  },
  {
    name: "into-internals",
    comment: "다른 컴포넌트의 내부 파일을 바로 가져옵니다. 그쪽을 고치면 이쪽이 깨집니다. 그 컴포넌트의 index.ts에서 가져오거나, 함께 쓰는 것이면 _shared로 옮기세요.",
    // 바탕이 되는 폴더와 _shared는 위의 두 규칙이 본다. $1은 제 폴더다.
    from: { path: "^(src/components/[^/]+|src/[^/]+)", pathNot: [DEMO, "^src/(hooks|lib|locale|theme|components/_shared)/"] },
    to: { path: "^src/components/[^/]+/", pathNot: ["^$1/", "^src/components/_shared/", String.raw`^src/components/[^/]+/index\.ts$`] },
  },
  {
    name: "site-to-internals",
    comment: "소개 사이트가 컴포넌트의 내부 파일이나 _shared를 가져옵니다. 앱에서는 쓸 수 없는 것이라 사이트의 예가 거짓이 됩니다. 공개 경로(`@/components/<이름>`)에서 가져오세요.",
    from: { path: "^site/", pathNot: DEMO },
    to: { path: "^src/components/", pathNot: String.raw`^src/components/[^/]+/index\.ts$` },
  },
];

/** 규칙을 어긴 의존을 규칙마다 `<가져오는 파일> -> <가져온 파일>`로 모은다. */
export async function findBadImports(root = ROOT) {
  if (!existsSync(join(root, "src"))) throw new Error(`src 폴더가 없습니다: ${root}`);
  const tsConfig = join(root, "tsconfig.json");
  const { output } = await cruise(
    ["src", "site"].filter((folder) => existsSync(join(root, folder))),
    { baseDir: root, tsPreCompilationDeps: true, doNotFollow: { path: "node_modules" }, tsConfig: { fileName: tsConfig }, validate: true, ruleSet: { forbidden: RULES.map((rule) => ({ severity: "error", ...rule })) } },
    undefined,
    { tsConfig: extractTSConfig(tsConfig) },
  );
  const found = Object.fromEntries(RULES.map(({ name }) => [name, []]));
  for (const { rule, from, to, cycle } of output.summary.violations)
    found[rule.name].push(cycle ? [from, ...cycle.map(({ name }) => name)].join(" -> ") : `${from} -> ${to}`);
  // 별칭(`@/`)을 풀지 못하면 어긴 것이 없는 것처럼 보인다.
  const unresolved = output.modules.flatMap(({ source, dependencies }) => dependencies.filter(({ module, couldNotResolve }) => couldNotResolve && /^(@\/|\.)/.test(module)).map(({ module }) => `${source} -> ${module}`));
  return { found, unresolved, fileCount: output.modules.filter(({ source }) => /^(src|site)\//.test(source)).length };
}

/** 적어 둔 것과 견줘 새로 생긴 것과 이제 없는 것을 나눈다. */
export function compare(found, baseline) {
  return RULES.map(({ name, comment }) => ({
    name,
    comment,
    added: found[name].filter((line) => !baseline[name]?.includes(line)),
    gone: (baseline[name] ?? []).filter((line) => !found[name].includes(line)),
  }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const { found, unresolved, fileCount } = await findBadImports();
  const results = compare(found, JSON.parse(readFileSync(join(ROOT, BASELINE), "utf8")));
  const print = (title, lines) => { if (lines.length > 0) console.error([`\n✗ ${title}`, ...lines.map((line) => `  ${line}`)].join("\n")); };

  print("찾지 못한 파일을 가져옵니다. 의존을 따라갈 수 없어 규칙을 어겨도 드러나지 않습니다. 경로의 오타나 tsconfig.json의 paths를 고치세요.", unresolved);
  for (const { name, comment, added, gone } of results) {
    print(`[${name}] ${comment}`, added);
    print(`[${name}] 이제 없는 것입니다. ${BASELINE}에서 지우세요.`, gone);
  }
  if (fileCount === 0) console.error("✗ 살펴본 파일이 없습니다.");
  const isBad = fileCount === 0 || unresolved.length > 0 || results.some(({ added, gone }) => added.length + gone.length > 0);
  if (isBad) process.exitCode = 1;
  else console.log(`[check:imports] 통과 — 파일 ${fileCount}개. 전부터 있던 것 ${Object.values(found).flat().length}개.`);
}
