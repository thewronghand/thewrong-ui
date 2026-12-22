#!/usr/bin/env node
/**
 * semantic.css의 토큰으로 src/styles/scopes.css를 만든다.
 *
 *   npm run tokens          만들기
 *   npm run tokens -- --check   semantic.css와 맞는지만 확인
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";

import { readModule } from "./docs/read-slots.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = "src/styles/scopes.css";

// 겹치는 순서와 애니메이션 이름은 테마와 상관없고, --shadow-*는 빌드할 때 --shadow-*-src로 굳는다.
const isInternal = (name) => /^--(z-|animate-|shadow-(?!.*-src$))/.test(name);

function readTokens(css) {
  const light = new Map();
  const dark = new Map();
  for (const node of postcss.parse(css).nodes) {
    const isLight = (node.type === "atrule" && node.name === "theme") || node.selector === ":root";
    const target = isLight ? light : node.selector === ".dark" ? dark : undefined;
    node.each?.((item) => {
      if (target && item.type === "decl" && item.prop.startsWith("--") && !isInternal(item.prop))
        target.set(item.prop, item.value.replace(/\s+/g, " ").replace(/\( /g, "(").replace(/ \)/g, ")"));
    });
  }
  return { light, dark };
}

export function buildScopes(root = ROOT) {
  const { light, dark } = readTokens(readFileSync(join(root, "src/styles/semantic.css"), "utf8"));
  const { IN_DARK } = readModule(root, "src/theme/scope.ts");
  const nested = ":where([data-theme] [data-theme])";
  const block = (selector, tokens, extra = "") =>
    `${selector} {\n${extra}${[...tokens].map(([name, value]) => `  ${name}: ${value};`).join("\n")}\n}`;
  return `/*
 * 생성 파일. 직접 고치지 않는다. semantic.css를 고친 뒤 npm run tokens로 다시 만든다.
 *
 * 1. .light: 다크 안에서 한 부분만 라이트로 되돌린다.
 * 2. 테마 안의 테마: 바깥 테마의 값이 새지 않도록 기본값에서 다시 시작한다.
 *    :where()라 특이도가 없어, 안쪽 테마가 선언한 값이 언제나 이긴다.
 */
${block(".light", [...dark.keys()].map((name) => [name, light.get(name)]), "  color-scheme: light;\n")}

${block(nested, light)}

${block(`${nested}${IN_DARK}`, dark)}
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const css = buildScopes();
  const path = join(ROOT, OUT);
  if (!process.argv.includes("--check")) {
    writeFileSync(path, css);
    console.log(`${OUT}를 만들었습니다.`);
  } else if (!existsSync(path) || readFileSync(path, "utf8") !== css) {
    console.error(`${OUT}가 semantic.css와 다릅니다. npm run tokens를 실행하세요.`);
    process.exitCode = 1;
  } else console.log(`${OUT}가 semantic.css와 맞습니다.`);
}
