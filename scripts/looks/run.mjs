#!/usr/bin/env node
/**
 * 소개 사이트의 모든 컴포넌트와 카드, All states 페이지를 테마마다 찍어, 기준 커밋과 모양이 다른 곳을 전후 사진으로 보여 준다.
 *
 * 사용: npm run looks -- [기준 커밋] [--theme <이름>,<이름>] [--out <폴더>]
 *   기준을 적지 않으면 origin/main에서 갈라진 곳과 비교한다. 뒤의 모양은 커밋하지 않은 변경까지 담은 지금 폴더다.
 *
 * 결과: <폴더>/summary.md, 바뀐 곳이 있으면 <폴더>/looks.html (기본 looks/)
 *   모양이 바뀐 것은 실패가 아니므로 종료 코드는 0이다. 찍지 못했을 때만 1이다.
 */
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";

import { launchCamera } from "./capture.mjs";
import { compareSites } from "./compare.mjs";
import { hasNews, writeReport, writeSummary } from "./report.mjs";
import { serveSite } from "./serve.mjs";

const root = resolve(import.meta.dirname, "../..");
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { theme: { type: "string" }, out: { type: "string", default: "looks" } },
});
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
const npm = (cwd, ...args) => execFileSync("npm", args, { cwd, stdio: ["ignore", "ignore", "inherit"] });

const base = git("rev-parse", "--verify", `${positionals[0] ?? git("merge-base", "origin/main", "HEAD")}^{commit}`);
const out = resolve(values.out);
const temporary = mkdtempSync(join(tmpdir(), "looks-"));
const before = join(temporary, "before");

const cleanups = [];
try {
  git("worktree", "add", "--detach", before, base);
  cleanups.push(() => git("worktree", "remove", "--force", before));
  console.log(`${base.slice(0, 7)}의 소개 사이트를 만드는 중`);
  // 의존성도 그 커밋의 lock대로 맞춰야 의존성을 올린 PR에서 바뀐 모양이 드러난다.
  npm(before, "ci", "--ignore-scripts", "--prefer-offline", "--no-audit", "--no-fund");
  npm(before, "run", "build:site");
  npm(root, "run", "build:site");

  const sites = {};
  for (const [side, folder] of [["before", before], ["after", root]]) {
    const site = await serveSite(join(folder, "site-dist"));
    sites[side] = site.url;
    cleanups.push(site.close);
  }
  const browser = await launchCamera();
  cleanups.push(() => browser.close());
  console.log("찍어서 비교하는 중");
  const result = await compareSites(browser, sites, { only: { themes: values.theme?.split(",") }, concurrency: availableParallelism(), hasStates: true });

  mkdirSync(out, { recursive: true });
  rmSync(join(out, "looks.html"), { force: true });
  const summary = writeSummary(result);
  writeFileSync(join(out, "summary.md"), summary);
  if (result.changes.length > 0) writeFileSync(join(out, "looks.html"), writeReport(result));
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `has-news=${hasNews(result)}\n`);
  console.log(`\n${summary}\n${out}`);
} finally {
  for (const cleanup of cleanups.reverse()) await cleanup();
  rmSync(temporary, { recursive: true, force: true });
}
