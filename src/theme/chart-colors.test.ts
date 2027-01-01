import { describe, expect, it } from "vitest";

import * as themes from "@/themes";

import { CHART_COLORS, chartColors, colorDistance } from "./chart-colors";
import { contrast } from "./color";
import { declaredTokens } from "./declared-tokens";
import { BASE_COLORS, type ThemeToken } from "./tokens";

const MODES = ["light", "dark"] as const;
const paletteOf = (read: (name: ThemeToken) => string | undefined) => CHART_COLORS.map((number) => read(`--color-chart-${number}`)!);
/** 나란히 놓이는 둘과, 원에서 마지막 조각과 맞닿는 첫 색. */
const neighbors = (palette: string[]) =>
  palette.flatMap((color, index) => palette.slice(index + 1).flatMap((other, offset) => (offset === 0 || index === 0 ? [colorDistance(color, other)] : [])));
const closest = (palette: string[]) => ({
  normal: Math.min(...neighbors(palette).map(({ normal }) => normal)),
  blind: Math.min(...neighbors(palette).map(({ blind }) => blind)),
});

describe("차트 색", () => {
  it("색각 이상에서 비슷해지는 빨강과 초록을 가깝다고 본다", () => {
    const { normal, blind } = colorDistance("#c0452f", "#5f7a1e");
    expect(normal).toBeGreaterThan(15);
    expect(blind).toBeLessThan(8);
  });

  const palettes = MODES.flatMap((mode) => [
    [`default ${mode}`, paletteOf((name) => BASE_COLORS[mode][name as keyof typeof BASE_COLORS.light])] as const,
    // akira는 색이 하나라 무늬와 점선으로 가른다. 그림은 scripts/qa/akira.test.mjs가 찍어서 견준다.
    ...Object.entries(themes).filter(([name]) => name !== "akira").map(([name, theme]) => [`${name} ${mode}`, paletteOf((token) => declaredTokens(theme, mode).get(token))] as const),
  ]);
  it.each(palettes)("%s: 이웃한 색이 색각 이상에서도 구분된다", (_, palette) => {
    const { normal, blind } = closest(palette);
    expect(normal).toBeGreaterThanOrEqual(15);
    expect(blind).toBeGreaterThanOrEqual(8);
  });

  it("기본 테마의 색은 만드는 규칙과 어긋나지 않는다", () => {
    const [accents, surfaces] = [
      { light: BASE_COLORS.light["--color-chart-1"], dark: BASE_COLORS.dark["--color-chart-1"] },
      { light: ["#ffffff"], dark: [BASE_COLORS.dark["--color-bg-surface"], BASE_COLORS.dark["--color-bg-page"]] },
    ];
    for (const mode of MODES) expect(BASE_COLORS[mode]).toMatchObject(chartColors(accents, surfaces)[mode]);
  });

  it("어떤 강조색을 주어도 여섯 색이 바탕에 묻히지 않고 서로 구분된다", () => {
    const surfaces = { light: ["#ffffff", "#fafafa"], dark: ["#1f2937", "#111827"] };
    const channel = ["00", "55", "aa", "ff"];
    for (const accent of channel.flatMap((r) => channel.flatMap((g) => channel.map((b) => `#${r}${g}${b}`)))) {
      const colors = chartColors({ light: accent, dark: accent }, surfaces);
      for (const mode of MODES) {
        const palette = paletteOf((name) => colors[mode][name]);
        for (const color of palette) for (const surface of surfaces[mode]) expect(contrast(color, surface), `${accent} ${mode} ${color}`).toBeGreaterThanOrEqual(3);
        const { normal, blind } = closest(palette);
        expect(normal, `${accent} ${mode} ${palette}`).toBeGreaterThanOrEqual(11);
        expect(blind, `${accent} ${mode} ${palette}`).toBeGreaterThanOrEqual(6);
      }
    }
  });
});
