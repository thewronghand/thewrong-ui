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

  it.each(["terminal", "rpg"] as const)("%s은 아이콘을 빠짐없이 12칸 도트 그림으로 바꾼다", (theme) => {
    const { icons } = themes[theme];
    expect(Object.keys(icons!).sort()).toEqual([...ICONS].sort());
    for (const [name, svg] of Object.entries(icons!)) expect(svg, name).toContain('viewBox="0 0 12 12"');
  });

  it.each(["terminal", "rpg"] as const)("%s은 그림자 토큰을 하나도 빠뜨리지 않고 번지지 않게 정한다", (theme) => {
    const { tokens } = themes[theme];
    const shadows = [...THEME_TOKENS].filter((name) => /^--shadow-.*-src$/.test(name)) as ThemeToken[];
    expect(shadows).toContain("--shadow-tooltip-src");
    for (const name of shadows) {
      const value = tokens![name];
      expect(value, name).toBeDefined();
      for (const shadow of [value!].flat()) expect(shadow, name).toMatch(/^\S+ \S+ (0 )?#/);
    }
  });

  it("paper는 물든 바탕에 놓인 글자와 오류의 포커스 링도 대비 기준을 지킨다", () => {
    const { css } = buildThemeCss(themes.paper);
    const read = (text: string) => Object.fromEntries([...text.matchAll(/(--color-[\w-]+): (#[0-9a-f]{6});/g)].reverse().map(([, name, value]) => [name, value!]));
    const light = read(css.slice(0, css.indexOf(".dark")));
    const highlights = [themes.paper.components!["list-item"]!.selected!.backgroundImage].flat().map((image) => decodeURIComponent(image as string).match(/fill=['"](#\w{6})/)![1]!);
    for (const [mode, colors] of [light, { ...light, ...read(css.slice(css.indexOf(".dark"))) }].entries()) {
      const rows = ["", "-selected", "-selected-hover", "-hover"].map((name) => colors[`--color-bg-table-row${name || "-odd"}`]!);
      for (const status of ["error", "warning", "success", "info", "primary", "neutral"])
        for (const background of [...rows, highlights[mode]!])
          expect(contrast(colors[`--color-${status}-fg`]!, background), `${mode} ${status} ${background}`).toBeGreaterThanOrEqual(4.5);
      // CodeDiff는 줄 바탕에 상태 색을 10%만 섞는다.
      const tint = (color: string) => `#${[1, 3, 5].map((start) => {
        const [over, under] = [color, colors["--color-bg-surface"]!].map((hex) => parseInt(hex.slice(start, start + 2), 16)) as [number, number];
        return Math.round(over * 0.1 + under * 0.9).toString(16).padStart(2, "0");
      }).join("")}`;
      for (const status of ["error", "success"])
        expect(contrast(colors[`--color-${status}-fg`]!, tint(colors[`--color-${status}`]!)), `${mode} ${status} 10%`).toBeGreaterThanOrEqual(4.5);
      for (const [text, background] of [["fg-muted", "bg-muted"], ["fg-subtle", "bg-subtle"], ["fg-subtle", "button-secondary-hover"], ["primary-fg", "button-secondary-hover"]])
        expect(contrast(colors[`--color-${text}`]!, colors[`--color-${background}`]!), `${mode} ${text} ${background}`).toBeGreaterThanOrEqual(4.5);
      for (const surface of ["page", "surface"])
        expect(contrast(colors["--color-focus-danger"]!, colors[`--color-bg-${surface}`]!), `${mode} ${surface}`).toBeGreaterThanOrEqual(3);
    }
  });

  it("paper는 앱이 칠해서 쓰는 star와 square를 뺀 모든 아이콘을 손으로 그은 그림으로 바꾼다", () => {
    // 테마의 그림은 선만 남아, 이 둘까지 바꾸면 칠한 것과 빈 것이 똑같이 보인다.
    expect(Object.keys(themes.paper.icons!).sort()).toEqual(ICONS.filter((name) => name !== "star" && name !== "square").sort());
  });

  it("rpg는 글자 크기 토큰을 하나도 빠뜨리지 않고 도트가 어긋나지 않는 16px의 배수로 정한다", () => {
    const sizes = [...THEME_TOKENS].filter((name) => /^--text-(?!.*--line-height$)/.test(name)) as ThemeToken[];
    expect(sizes).toContain("--text-sm");
    for (const name of sizes) expect(["16px", "32px"], name).toContain(themes.rpg.tokens![name]);
  });

  it.each(["rpg", "paper"] as const)("%s가 그림으로 넣은 도형은 CSS 주소에 그대로 쓸 수 있다", (theme) => {
    const images = [...buildThemeCss(themes[theme]).css.matchAll(/url\("data:image\/svg\+xml,([^"]*)"\)/g)].map(([, image]) => image!);
    expect(images.length).toBeGreaterThan(0);
    for (const image of new Set(images)) {
      expect(image).not.toMatch(/[#<>\n]/);
      expect(decodeURIComponent(image)).toMatch(/^<svg [^<>]*>(<\/?\w+[^<>]*>)+<\/svg>$/);
    }
  });
});
