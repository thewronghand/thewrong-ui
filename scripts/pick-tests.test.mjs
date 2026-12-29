import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { findTheme, pickTests, readThemes } from "./pick-tests.mjs";

const THEMES = ["jelly", "paper"];
const TESTS = {
  "src/theme/theme.test.ts": "",
  "scripts/qa/jelly-scroll.test.mjs": "",
  "scripts/qa/splash.test.mjs": 'withTheme("jelly")',
  "scripts/qa/dates.test.mjs": 'const THEMES = ["paper", "jelly"];',
  "scripts/qa/overlays.test.mjs": "",
};
const pick = (...changed) => pickTests(changed, TESTS, THEMES);

describe("바뀐 파일로 테스트 고르기", () => {
  it("제 파일이 있는 테마를 모두 찾는다", () => {
    expect(readThemes(readFileSync("src/themes/index.ts", "utf8"))).toEqual(expect.arrayContaining(["jelly", "paper", "rpg"]));
  });

  it("테마만 쓰는 파일을 가려낸다", () => {
    for (const path of ["src/themes/jelly/pick.ts", "src/themes/fonts/jelly.css", "tests/fixtures/jelly-states.tsx", "scripts/qa/jelly-page.mjs", "scripts/draw-jelly.mjs"]) expect(findTheme(path, THEMES), path).toBe("jelly");
    for (const path of ["src/themes/index.ts", "src/themes/jellyfish.ts", "src/components/button/Button.tsx", "scripts/qa/browser.mjs"]) expect(findTheme(path, THEMES), path).toBeUndefined();
  });

  it("테마 하나만 바뀌면 그 테마를 다루는 테스트와 src의 테스트를 고른다", () => {
    expect(pick("src/themes/jelly/pick.ts")).toEqual({ all: [], picked: ["scripts/qa/dates.test.mjs", "scripts/qa/jelly-scroll.test.mjs", "scripts/qa/splash.test.mjs", "src/theme/theme.test.ts"] });
    expect(pick("src/themes/paper.ts").picked).toEqual(["scripts/qa/dates.test.mjs", "src/theme/theme.test.ts"]);
  });

  it("함께 쓰는 파일이 하나라도 바뀌면 전체를 돌린다", () => {
    expect(pick("src/themes/jelly/pick.ts", "src/components/button/Button.tsx").all).toEqual(["src/components/button/Button.tsx"]);
    expect(pick("package.json").all).toEqual(["package.json"]);
  });

  it("테스트만 바뀌면 그 테스트만, 문서만 바뀌면 아무것도 돌리지 않는다", () => {
    expect(pick("scripts/qa/overlays.test.mjs", "docs/choosing.md", "README.md")).toEqual({ all: [], picked: ["scripts/qa/overlays.test.mjs"] });
  });
});
