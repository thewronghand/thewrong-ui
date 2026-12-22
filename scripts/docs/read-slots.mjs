import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

/** import가 없는(타입 import는 괜찮다) 순수 데이터 모듈을 바꿔 실행하고 내보낸 값을 돌려준다. */
export function readModule(root, path) {
  const source = readFileSync(join(root, path), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exported = {};
  new Function("exports", outputText)(exported);
  return exported;
}

/** src/theme/slots.ts의 이름표 목록을 읽는다. */
export const readSlots = (root) => readModule(root, "src/theme/slots.ts").SLOTS;
