import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

/** src/theme/slots.ts의 이름표 목록을 읽는다. import가 없는 순수 데이터 파일이라 그대로 바꿔 실행한다. */
export function readSlots(root) {
  const source = readFileSync(join(root, "src/theme/slots.ts"), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exported = {};
  new Function("exports", outputText)(exported);
  return exported.SLOTS;
}
