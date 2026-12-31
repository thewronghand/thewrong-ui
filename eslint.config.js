import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import { readFileSync } from "node:fs";
import local from "./scripts/lint/plugin.mjs";

const limits = JSON.parse(readFileSync(new URL("./scripts/lint/limits.json", import.meta.url), "utf8"));

export default tseslint.config(
  { ignores: ["dist", "node_modules", "storybook-static", "site-dist"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      globals: { ...globals.browser },
    },
    plugins: {
      "react-hooks": reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,

      // Critical Rule #1 — any 금지.
      "@typescript-eslint/no-explicit-any": "error",

      // 폴더 밖 상대경로 import 금지(../). 같은 폴더 형제(./)는 허용.
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../*"],
              message: "폴더 밖 참조는 @/ 절대경로를 쓰세요 (같은 폴더 형제 ./ 는 허용).",
            },
          ],
        },
      ],

      // 라이브러리라 unused는 잡되, _ 프리픽스는 의도적 미사용으로 허용
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    // table/select는 검증된 구현을 거의 그대로 이관한 "내부 서브폴더(hooks/components)를 가진 모듈".
    // 모듈 내부에서 부모의 types/utils를 ../로 참조하는 건 정상적 응집 → no-restricted-imports 완화
    // (모듈 밖을 ../../로 넘는 건 여전히 없어야 하지만, 현재 그런 참조는 없음)
    files: ["src/components/table/**/*.{ts,tsx}", "src/components/select/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": "off",
    },
  },
  {
    // 사이트는 저장소의 docs/와 공용 설정을 읽는다. 그 밖에는 앱처럼 공개 경로로 가져온다.
    files: ["site/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": "off",
    },
  },
  {
    // stories는 데모 코드 — 일부 룰 완화
    files: ["**/*.stories.tsx"],
    rules: {
      "react-hooks/rules-of-hooks": "off",
    },
  },
  {
    // 새로 짠 코드가 읽기 어려워지는 것을 막는다. 규칙의 까닭과 전부터 있던 위반을 다루는 법은 scripts/lint/plugin.mjs에 있다.
    files: ["src/**/*.{ts,tsx}", "site/**/*.{ts,tsx}"],
    ignores: ["**/*.stories.tsx", "**/*.test.ts", "**/examples/**"],
    plugins: { local },
    rules: {
      "local/function-complexity": ["error", { max: 15, known: limits.complexity }],
      "local/file-length": ["error", { max: 800, known: limits.lines }],
      "local/no-nested-ternary": "error",
      "local/no-non-null-assertion": "error",
      "local/no-double-assertion": "error",
      "local/no-silent-catch": "error",
      "local/one-statement-per-line": "error",
      // 빈 catch는 local/no-silent-catch가 까닭까지 물으므로 두 번 알리지 않는다.
      "no-empty": ["error", { allowEmptyCatch: true }],
    },
  },
);
