import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const START = "<!-- thewrong-ui:start -->";
const END = "<!-- thewrong-ui:end -->";
const BLOCK = `${START}
## @thewrong/ui

UI를 만들거나 고칠 때는 이 라이브러리의 컴포넌트를 먼저 쓴다. 이름이나 prop을 추측하지 말고 설치된 버전의 문서를 읽는다.

- \`npx @thewrong/ui docs\`: 컴포넌트 목록
- \`npx @thewrong/ui docs Button Modal\`: 사용법과 props
- \`npx @thewrong/ui docs choosing\`: 비슷한 컴포넌트 중 고르기
- \`npx @thewrong/ui docs patterns\`: 화면을 짜기 전에 읽는 설명 글, 버튼, 재확인, 로딩의 기준
- \`npx @thewrong/ui doctor\`: 빠진 스타일과 패키지 검사. 컴포넌트를 새로 쓴 뒤 실행한다

컴포넌트는 \`@thewrong/ui/button\`처럼 폴더별 경로에서 가져온다.
${END}`;

export function runInit([file = "AGENTS.md"], { cwd }) {
  const path = resolve(cwd, file);
  const before = existsSync(path) ? readFileSync(path, "utf8") : "";
  const start = before.indexOf(START);
  const end = before.indexOf(END);
  if (start === -1 !== (end === -1) || end < start) {
    console.error(`${file}의 ${START}와 ${END} 표시가 짝이 맞지 않습니다. 직접 정리한 뒤 다시 실행하세요.`);
    return 1;
  }
  const after =
    start === -1
      ? `${before.trimEnd()}${before.trim() === "" ? "" : "\n\n"}${BLOCK}\n`
      : `${before.slice(0, start)}${BLOCK}${before.slice(end + END.length)}`;
  if (after === before) {
    console.log(`${file}의 지침이 이미 최신입니다.`);
    return 0;
  }
  writeFileSync(path, after);
  console.log(`${file}에 @thewrong/ui 지침을 ${start === -1 ? "추가" : "갱신"}했습니다.`);
  const claude = resolve(cwd, "CLAUDE.md");
  if (file === "AGENTS.md" && existsSync(claude) && !readFileSync(claude, "utf8").includes("AGENTS.md"))
    console.log("CLAUDE.md가 AGENTS.md를 불러오지 않습니다. CLAUDE.md에 @AGENTS.md 한 줄을 추가하세요.");
  return 0;
}
