import { existsSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const USAGE = `사용법:
  npx @thewrong/ui theme [파일] [--out theme.css]
  npx @thewrong/ui theme --accent "#2563eb" [--neutral "#64748b"] [--name 이름] [--out theme.css]`;

const OPTIONS = {
  accent: { type: "string" },
  neutral: { type: "string" },
  name: { type: "string" },
  out: { type: "string", default: "theme.css" },
};

async function readTheme(file, cwd) {
  const path = resolve(cwd, file);
  if (!existsSync(path)) throw new Error(`${file} 파일이 없습니다. defineTheme으로 만든 테마를 default로 내보내는 파일이 필요합니다.\n\n${USAGE}`);
  const { default: theme } = await import(pathToFileURL(path).href);
  if (typeof theme !== "object" || theme === null) throw new Error(`${file}에 default export가 없습니다. export default defineTheme({ ... })로 내보내세요.`);
  return theme;
}

/** 테마 파일이나 강조색 하나를 CSS 파일로 만든다. */
export async function runTheme(args, { packageRoot, cwd }) {
  try {
    const { values, positionals } = parseArgs({ args, options: OPTIONS, allowPositionals: true });
    const { accent, neutral, name, out } = values;
    if (positionals.length > 1) throw new Error(`테마 파일은 하나만 받습니다.\n\n${USAGE}`);
    if (accent !== undefined && positionals.length > 0) throw new Error("테마 파일과 --accent는 함께 쓸 수 없습니다. 강조색은 파일의 accent에 적으세요.");
    for (const option of ["neutral", "name"])
      if (accent === undefined && values[option] !== undefined) throw new Error(`--${option}은 --accent와 함께 씁니다. 파일을 쓸 때는 파일의 ${option}에 적으세요.`);

    const { buildThemeCss, buildVariantTypes, defineTheme, describeContrastProblem } = await import(pathToFileURL(join(packageRoot, "dist/theme.esm.js")).href);
    const input = accent === undefined ? await readTheme(positionals[0] ?? "theme.mjs", cwd) : { accent, neutral, name };
    const theme = defineTheme(input);
    const { css, problems } = buildThemeCss(theme);
    writeFileSync(resolve(cwd, out), css);
    console.log(`${out} 파일을 만들었습니다. styles.css 다음에 불러오세요.`);
    const types = buildVariantTypes(theme);
    if (types !== undefined) {
      const typesOut = `${out.replace(/\.css$/, "")}-variants.d.ts`;
      writeFileSync(resolve(cwd, typesOut), types);
      console.log(`${typesOut} 파일을 만들었습니다. 더한 variant의 타입이므로 TypeScript가 읽는 폴더에 둡니다.`);
    }
    if (theme.name !== undefined) console.log(`테마를 켤 때는 <html data-theme="${theme.name}">로 지정합니다.`);
    if (problems.length > 0)
      console.error(`\n읽기 어려운 색이 ${problems.length}곳 있습니다.\n${problems.map((problem) => `- ${describeContrastProblem(problem)}`).join("\n")}`);
    return 0;
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return 1;
  }
}
