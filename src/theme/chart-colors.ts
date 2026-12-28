/** 차트의 시리즈 색. 강조색을 첫 색으로 두고, 색각 이상에서도 구분되는 색을 차례로 고른다. */

import { contrast, linearRgbToOklab, normalizeHex, shiftLightness, toHex, toLinearRgb, toOklch } from "./color";
import type { ThemeMode } from "./contrast";
import type { ThemeToken } from "./tokens";

/** 여섯을 넘기면 색만으로는 구분되지 않는다. */
export const CHART_COLORS = [1, 2, 3, 4, 5, 6] as const;
const MODES = ["light", "dark"] as const;
type ByMode<T> = Record<ThemeMode, T>;
type Seen = readonly (readonly [number, number, number])[];

/** 적색맹과 녹색맹이 보는 색(Machado 외 2009, 심도 1.0). 선형 RGB에 곱한다. */
const COLOR_BLINDNESS = [
  [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
] as const;

/** 한 색이 보이는 모습 셋: 그대로, 적색맹, 녹색맹. */
function seen(hex: string): Seen {
  const [r, g, b] = toLinearRgb(hex);
  const simulated = COLOR_BLINDNESS.map(
    (matrix) => matrix.map((row) => Math.max(0, Math.min(1, row[0] * r + row[1] * g + row[2] * b))) as [number, number, number],
  );
  return [[r, g, b] as const, ...simulated].map(linearRgbToOklab);
}

function distance(first: Seen, second: Seen): { normal: number; blind: number } {
  const [normal, ...blind] = first.map((from, index) => 100 * Math.hypot(...from.map((value, axis) => value - second[index]![axis]!)));
  return { normal: normal!, blind: Math.min(...blind) };
}

/** 두 색이 떨어진 정도(OKLab 거리 × 100). `blind`는 적색맹과 녹색맹 가운데 더 가까운 쪽이다. */
export const colorDistance = (first: string, second: string) => distance(seen(first), seen(second));

/** 고를 수 있는 색조와 채도, 그 색조가 탁해지지 않는 밝기. 똑같이 구분되면 앞에 적은 것을 쓴다. */
const HUES: readonly { h: number; c: number; light: readonly number[]; dark: readonly number[] }[] = [
  { h: 50, c: 0.18, light: [0.66, 0.6], dark: [0.7, 0.76, 0.64] }, // 주황
  { h: 185, c: 0.12, light: [0.6, 0.53, 0.46], dark: [0.7, 0.78, 0.62, 0.84] }, // 청록
  { h: 355, c: 0.19, light: [0.64, 0.55, 0.46], dark: [0.7, 0.78, 0.62] }, // 분홍
  { h: 250, c: 0.16, light: [0.56, 0.64, 0.48], dark: [0.68, 0.76, 0.6] }, // 파랑
  { h: 85, c: 0.15, light: [0.66, 0.62], dark: [0.84, 0.76] }, // 노랑
  { h: 145, c: 0.16, light: [0.55, 0.63, 0.46], dark: [0.7, 0.8, 0.62] }, // 초록
  { h: 295, c: 0.19, light: [0.55, 0.64, 0.46], dark: [0.7, 0.78, 0.62] }, // 보라
  { h: 25, c: 0.19, light: [0.6, 0.53, 0.46], dark: [0.7, 0.63, 0.76] }, // 빨강
  { h: 225, c: 0.12, light: [0.64, 0.56, 0.48], dark: [0.78, 0.68, 0.6] }, // 하늘
];
/** 이보다 가까운 색조는 강조색과 같은 색으로 읽힌다. */
const SAME_HUE = 22;
/** 색각 이상이 없을 때와 있을 때, 이만큼 떨어지면 넉넉히 구분된다. */
const CLEAR = { normal: 15, blind: 8 };

const hueGap = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const isVisible = (color: string, surfaces: readonly string[]) => surfaces.every((surface) => contrast(color, surface) >= 3);

/** 강조색이 바탕에 묻히면 보일 때까지 밝기만 옮긴다. */
function visibleAccent(mode: ThemeMode, accent: string, surfaces: readonly string[]): string {
  let color = accent;
  for (let step = 1; step <= 100 && !isVisible(color, surfaces); step += 1) color = shiftLightness(accent, (mode === "light" ? -0.01 : 0.01) * step);
  return color;
}

/**
 * 라이트와 다크의 시리즈 색을 함께 고른다. 같은 번호는 두 모드에서 같은 색조다.
 *
 * 색을 하나 더할 때마다 남은 색조 가운데 이미 고른 색과 가장 잘 구분되는 것을 쓴다.
 * 나란히 놓이는 앞의 색과, 원에서 마지막 색과 맞닿는 첫 색을 더 무겁게 본다.
 */
export function chartColors(accents: ByMode<string>, surfaces: ByMode<readonly string[]>): ByMode<Partial<Record<ThemeToken, string>>> {
  const picked = Object.fromEntries(
    MODES.map((mode) => [mode, [visibleAccent(mode, normalizeHex(accents[mode]), surfaces[mode])].map((hex) => ({ hex, seen: seen(hex) }))]),
  ) as ByMode<{ hex: string; seen: Seen }[]>;
  const accentHues = MODES.map((mode) => toOklch(picked[mode][0]!.hex)).filter(({ c }) => c > 0.04);
  const isFar = ({ h }: { h: number }) => accentHues.every((accent) => hueGap(accent.h, h) >= SAME_HUE);
  const candidates = HUES.filter(isFar).map((hue) =>
    MODES.map((mode) =>
      hue[mode].map((l) => toHex({ l, c: hue.c, h: hue.h })).filter((hex) => isVisible(hex, surfaces[mode])).map((hex) => ({ hex, seen: seen(hex) })),
    ),
  ).filter((tones) => tones.every((options) => options.length > 0));

  /** 1 이상이면 넉넉히 구분된다. 1.5를 넘으면 더 벌어져도 같게 본다. */
  const clarity = (mode: ThemeMode, option: Seen) =>
    Math.min(
      1.5,
      ...picked[mode].map((other, index) => {
        const { normal, blind } = distance(option, other.seen);
        const isNeighbor = index === 0 || index === picked[mode].length - 1;
        return Math.min(normal / CLEAR.normal, blind / CLEAR.blind) * (isNeighbor ? 1 : 1.7);
      }),
    );
  while (picked.light.length < CHART_COLORS.length && candidates.length > 0) {
    const ranked = candidates.map((tones, index) => {
      const best = tones.map((options, modeIndex) =>
        options.map((option) => ({ option, score: clarity(MODES[modeIndex]!, option.seen) })).reduce((a, b) => (b.score > a.score ? b : a)),
      );
      return { index, best, score: Math.min(...best.map(({ score }) => score)) };
    });
    const { index, best } = ranked.reduce((a, b) => (b.score > a.score ? b : a));
    MODES.forEach((mode, modeIndex) => picked[mode].push(best[modeIndex]!.option));
    candidates.splice(index, 1);
  }
  return Object.fromEntries(
    MODES.map((mode) => [mode, Object.fromEntries(picked[mode].map(({ hex }, index) => [`--color-chart-${index + 1}`, hex]))]),
  ) as ByMode<Partial<Record<ThemeToken, string>>>;
}
