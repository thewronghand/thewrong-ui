import { describe, expect, it } from "vitest";

import { buildThemeCss, describeContrastProblem, ICONS } from "@/theme";

import { contrast } from "@/theme/color";
import { THEME_TOKENS, type ThemeToken } from "@/theme/tokens";
import type { ContrastProblem } from "@/theme/contrast";

import * as themes from "./index";

/** carrot은 채도 높은 주황 위에 흰 글자를 쓴다. 이 짝만 4.5:1 대신 2.9:1까지 허용한다. */
const isBrandText = ({ foreground, background, ratio = 0 }: ContrastProblem) =>
  foreground === "--color-fg-on-primary" && background.startsWith("--color-primary") && ratio > 2.9;

/** carrot은 상태 글자를 옅은 상태 바탕이 아니라 표면 위에 놓는다. 실제로 칠한 색은 scripts/qa/accessibility.test.mjs가 확인한다. */
const isUnusedPlane = ({ foreground, background }: ContrastProblem) =>
  /^--color-(success|warning|info)-fg$/.test(foreground) && background === foreground.replace("-fg", "-subtle");

describe("완성된 테마", () => {
  it.each(Object.entries(themes))("%s는 이름이 같고 모든 짝이 대비 기준을 지킨다", (name, theme) => {
    expect(theme.name).toBe(name);
    const problems = buildThemeCss(theme).problems.filter((problem) => !(name === "carrot" && (isBrandText(problem) || isUnusedPlane(problem))));
    expect(problems.map(describeContrastProblem)).toEqual([]);
  });

  it("carrot은 높은 대비를 고른 기기에서 주황 위의 흰 글자도 기준을 지킨다", () => {
    const { tokens } = themes.carrot.conditions!.find(({ when }) => when.contrast === "more")!;
    const colors = ["--color-primary", "--color-primary-hover", "--color-primary-active"] as const;
    for (const color of colors) expect(contrast("#ffffff", tokens![color] as string), color).toBeGreaterThanOrEqual(4.5);
  });

  it("terminal은 아이콘을 빠짐없이 12칸 도트 그림으로 바꾼다", () => {
    expect(Object.keys(themes.terminal.icons!).sort()).toEqual([...ICONS].sort());
    for (const [name, svg] of Object.entries(themes.terminal.icons!)) expect(svg, name).toContain('viewBox="0 0 12 12"');
  });

  it("terminal은 그림자 토큰을 하나도 빠뜨리지 않고 번지지 않게 정한다", () => {
    const { tokens } = themes.terminal;
    const shadows = [...THEME_TOKENS].filter((name) => /^--shadow-.*-src$/.test(name)) as ThemeToken[];
    expect(shadows).toContain("--shadow-tooltip-src");
    for (const name of shadows) {
      const value = tokens![name];
      expect(value, name).toBeDefined();
      for (const shadow of [value!].flat()) expect(shadow, name).toMatch(/^\S+ \S+ (0 )?#/);
    }
  });
});
