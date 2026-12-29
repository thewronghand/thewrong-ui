import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { findTheme, pickTests, readThemes } from "./pick-tests.mjs";

const THEMES = ["jelly", "paper"];
const open = (name) => `await page.goto(\`\${base}tests/fixtures/${name}.html\`)`;
const FILES = {
  "src/theme/theme.test.ts": "",
  "scripts/qa/package-entries.test.mjs": "",
  "scripts/qa/jelly-scroll.test.mjs": open("jelly"),
  "scripts/qa/jelly-page.mjs": open("states"),
  "scripts/qa/states.test.mjs": 'import { withPage } from "./jelly-page.mjs";',
  "scripts/qa/dates.test.mjs": open("dates"),
  "scripts/qa/overlays.test.mjs": open("overlays"),
  "tests/fixtures/jelly.tsx": 'import { jelly } from "@/themes";',
  "tests/fixtures/states.tsx": 'import { FACES } from "./parts";',
  "tests/fixtures/parts.tsx": 'export const FACES = ["paper"];',
  "tests/fixtures/dates.tsx": 'import * as builtIn from "@/themes";',
  "tests/fixtures/overlays.tsx": "",
};
const ALWAYS = ["scripts/qa/package-entries.test.mjs", "src/theme/theme.test.ts"];
const pick = (...changed) => pickTests(changed, FILES, THEMES);

describe("바뀐 파일로 테스트 고르기", () => {
  it("테마만 쓰는 파일을 가려낸다", () => {
    for (const path of ["src/themes/jelly/pick.ts", "src/themes/fonts/jelly.css", "tests/fixtures/jelly-states.tsx", "scripts/qa/jelly-page.mjs", "scripts/draw-jelly.mjs"]) expect(findTheme(path, THEMES), path).toBe("jelly");
    for (const path of ["src/themes/index.ts", "src/themes/jellyfish.ts", "src/components/button/Button.tsx", "scripts/qa/browser.mjs"]) expect(findTheme(path, THEMES), path).toBeUndefined();
  });

  it("테마 하나만 바뀌면 그 테마를 그리지 않는 브라우저 테스트만 뺀다", () => {
    expect(pick("src/themes/jelly/pick.ts")).toEqual({ all: [], picked: ["scripts/qa/dates.test.mjs", "scripts/qa/jelly-scroll.test.mjs", ...ALWAYS.slice(0, 1), "scripts/qa/states.test.mjs", ...ALWAYS.slice(1)] });
  });

  it("테마의 이름이 테스트가 아니라 화면에만 있어도 고른다", () => {
    expect(pick("src/themes/paper.ts").picked).toEqual(["scripts/qa/dates.test.mjs", ...ALWAYS.slice(0, 1), "scripts/qa/states.test.mjs", ...ALWAYS.slice(1)]);
  });

  it("함께 쓰는 파일이 하나라도 바뀌면 전체를 돌린다", () => {
    expect(pick("src/themes/jelly/pick.ts", "src/components/button/Button.tsx").all).toEqual(["src/components/button/Button.tsx"]);
    expect(pick("package.json").all).toEqual(["package.json"]);
  });

  it("테스트만 바뀌면 그 테스트만, 문서만 바뀌거나 테스트를 지우면 아무것도 돌리지 않는다", () => {
    expect(pick("scripts/qa/overlays.test.mjs", "docs/choosing.md", "README.md", "scripts/qa/removed.test.mjs")).toEqual({ all: [], picked: ["scripts/qa/overlays.test.mjs"] });
  });

  it("이 저장소의 테마마다 빌드 결과와 모든 테마를 보는 테스트를 고르고, 상관없는 것은 뺀다", () => {
    const list = (folder) => readdirSync(folder, { recursive: true }).map((path) => `${folder}/${path}`).filter((path) => /\.(mjs|tsx?)$/.test(path));
    const files = Object.fromEntries([...list("scripts"), ...list("tests/fixtures")].map((path) => [path, readFileSync(path, "utf8")]));
    const themes = readThemes(readFileSync("src/themes/index.ts", "utf8"));
    expect(themes).toEqual(expect.arrayContaining(["jelly", "paper", "rpg"]));
    for (const theme of themes) {
      const { all, picked } = pickTests([`src/themes/fonts/${theme}.css`], files, themes);
      expect(all, theme).toEqual([]);
      expect(picked, theme).toEqual(expect.arrayContaining(["package-entries", "accessibility", "dates", "charts"].map((name) => `scripts/qa/${name}.test.mjs`)));
      expect(picked, theme).not.toContain("scripts/qa/component-contract.test.mjs");
    }
  });
});
