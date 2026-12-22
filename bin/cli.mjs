#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { runDocs } from "./docs.mjs";
import { runDoctor } from "./doctor.mjs";
import { runInit } from "./init.mjs";
import { runTheme } from "./theme.mjs";

const HELP = `사용법: npx @thewrong/ui <명령>

  docs [이름...]   컴포넌트나 공통 문서를 출력한다. 이름을 생략하면 전체 목록을 출력한다.
  doctor [폴더]    스타일 import와 필요한 패키지가 빠졌는지 검사한다.
  init [파일]      에이전트 지침을 추가하거나 갱신한다. 기본 파일은 AGENTS.md다.
  theme [파일]     defineTheme으로 만든 테마를 CSS로 만든다. 기본 파일은 theme.mjs다.
                   --accent "#2563eb"로 강조색만 줄 수도 있다. --out으로 저장할 파일을 정한다.
`;

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
const [command, ...args] = process.argv.slice(2);
const commands = { docs: runDocs, doctor: runDoctor, init: runInit, theme: runTheme };

if (command === undefined || ["help", "--help", "-h"].includes(command)) {
  console.log(HELP);
} else if (["--version", "-v"].includes(command)) {
  console.log(readJson(join(packageRoot, "package.json")).version);
} else if (!Object.hasOwn(commands, command)) {
  console.error(`모르는 명령입니다: ${command}\n\n${HELP}`);
  process.exitCode = 1;
} else {
  const manifestPath = join(packageRoot, "docs/manifest.json");
  if (!existsSync(manifestPath)) throw new Error(`${manifestPath}가 없습니다. 패키지를 다시 설치하세요.`);
  process.exitCode = await commands[command](args, {
    packageRoot,
    manifest: readJson(manifestPath),
    packageJson: readJson(join(packageRoot, "package.json")),
    cwd: process.cwd(),
  });
}
