/** 색 계산. DOM과 Node 어디서나 돌도록 순수 함수만 둔다. */

type Oklch = { l: number; c: number; h: number };

export const PALETTE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type PaletteStep = (typeof PALETTE_STEPS)[number];
export type Palette = Record<PaletteStep, string>;

/** 기본 보라 팔레트의 단계별 밝기와, 600 단계를 1로 둔 채도 비율. 어떤 강조색이든 같은 간격으로 펼친다. */
const STEP_LIGHTNESS = [0.971, 0.946, 0.898, 0.819, 0.719, 0.615, 0.546, 0.493, 0.435, 0.382, 0.285];
const STEP_CHROMA = [0.06, 0.11, 0.22, 0.4, 0.63, 0.87, 1, 0.98, 0.86, 0.73, 0.55];

const toLinear = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const toGamma = (value: number) => (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055);

/** `#abc`와 `#aabbcc`를 소문자 여섯 자리로 맞춘다. */
export function normalizeHex(value: string): string {
  const text = value.trim().toLowerCase();
  if (/^#[\da-f]{6}$/.test(text)) return text;
  if (/^#[\da-f]{3}$/.test(text)) return `#${[...text.slice(1)].map((digit) => digit + digit).join("")}`;
  throw new Error(`색은 "#ffd54a"처럼 # 뒤에 3자리나 6자리로 적습니다: ${value}`);
}

const channels = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);

/** 선형 RGB. 빛의 양에 비례해, 색각 이상처럼 빛을 섞는 계산에 쓴다. */
export const toLinearRgb = (hex: string) => channels(hex).map(toLinear) as [number, number, number];

/** 사람 눈에 보이는 차이만큼 떨어지게 놓은 좌표. */
export function linearRgbToOklab([r, g, b]: readonly [number, number, number]): [number, number, number] {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function toOklch(hex: string): Oklch {
  const [l, x, y] = linearRgbToOklab(toLinearRgb(hex));
  return { l, c: Math.hypot(x, y), h: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360 };
}

function oklchToLinearRgb({ l: lightness, c, h }: Oklch): number[] {
  const x = c * Math.cos((h * Math.PI) / 180);
  const y = c * Math.sin((h * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * x + 0.2158037573 * y) ** 3;
  const m = (lightness - 0.1055613458 * x - 0.0638541728 * y) ** 3;
  const s = (lightness - 0.0894841775 * x - 1.291485548 * y) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** 화면이 낼 수 없는 색은 밝기와 색상을 지키고 채도만 낮춘다. */
export function toHex(color: Oklch): string {
  const isInGamut = (c: number) => oklchToLinearRgb({ ...color, c }).every((value) => value >= -0.0005 && value <= 1.0005);
  let chroma = color.c;
  if (!isInGamut(chroma)) {
    let low = 0;
    for (let high = chroma, count = 0; count < 20; count += 1) {
      const middle = (low + high) / 2;
      if (isInGamut(middle)) low = middle;
      else high = middle;
    }
    chroma = low;
  }
  const digits = oklchToLinearRgb({ ...color, c: chroma }).map((value) =>
    Math.round(toGamma(Math.min(1, Math.max(0, value))) * 255).toString(16).padStart(2, "0"),
  );
  return `#${digits.join("")}`;
}

export function luminance(hex: string): number {
  const [r, g, b] = toLinearRgb(normalizeHex(hex));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 대비. 글자는 4.5, 선과 아이콘은 3 이상이어야 한다. */
export function contrast(first: string, second: string): number {
  const [a, b] = [luminance(first), luminance(second)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** 색상과 채도를 지키고 밝기만 옮긴다. */
export function shiftLightness(hex: string, amount: number): string {
  const color = toOklch(normalizeHex(hex));
  return toHex({ ...color, l: Math.min(1, Math.max(0, color.l + amount)) });
}

/** `over`를 비율만큼 겹쳐 칠한 색. 반투명 색을 불투명한 값 하나로 만든다. */
export function mix(base: string, over: string, ratio: number): string {
  const [from, to] = [channels(normalizeHex(base)), channels(normalizeHex(over))];
  return `#${from.map((value, index) => Math.round((value + (to[index]! - value) * ratio) * 255).toString(16).padStart(2, "0")).join("")}`;
}

/** 밝기(WCAG 휘도)를 지키고 색상과 채도만 바꾼다. 무채색에 색을 입혀도 대비가 그대로다. */
export function tint(hex: string, hue: number, chroma: number): string {
  const target = luminance(hex);
  let low = 0;
  for (let high = 1, count = 0; count < 24; count += 1) {
    const middle = (low + high) / 2;
    if (luminance(toHex({ l: middle, c: chroma, h: hue })) < target) low = middle;
    else high = middle;
  }
  return toHex({ l: low, c: chroma, h: hue });
}

/**
 * 노랑은 그대로 어둡게 하면 국방색이 된다. 어두운 단계로 갈수록 주황 쪽으로 돌린다.
 * 노랑이 아닌 색은 그대로다.
 */
function darkerHue(hue: number, amount: number): number {
  if (hue <= 70 || hue >= 115) return hue;
  return hue - (hue - 60) * 0.7 * amount;
}

/**
 * 강조색 하나를 가장 옅은 50부터 가장 짙은 950까지 11단계로 펼친다.
 * 받은 색은 밝기가 가장 가까운 단계에 그대로 들어간다.
 */
export function createPalette(accent: string): Palette {
  const hex = normalizeHex(accent);
  const base = toOklch(hex);
  const anchor = STEP_LIGHTNESS.reduce(
    (best, value, index) => (Math.abs(value - base.l) < Math.abs(STEP_LIGHTNESS[best]! - base.l) ? index : best),
    0,
  );
  const first = STEP_LIGHTNESS[0]!;
  const last = STEP_LIGHTNESS[STEP_LIGHTNESS.length - 1]!;
  const target = STEP_LIGHTNESS[anchor]!;
  // 받은 색을 끼운 자리에서 간격이 튀지 않게 위아래 단계의 밝기를 나누어 맞춘다.
  const lightnessOf = (index: number) => {
    const value = STEP_LIGHTNESS[index]!;
    if (index < anchor) {
      const top = Math.max(first, base.l + 0.012 * anchor);
      return base.l + ((value - target) / (first - target)) * (top - base.l);
    }
    const bottom = Math.min(last, base.l - 0.02 * (STEP_LIGHTNESS.length - 1 - anchor));
    return base.l - ((target - value) / (target - last)) * (base.l - bottom);
  };
  // 아주 옅은 색을 받으면 그 단계의 낮은 채도를 되돌려 가운데 단계의 채도를 구한다.
  const anchorChroma = STEP_CHROMA[anchor]!;
  const peak = Math.min(0.24, base.c / Math.max(anchorChroma, 0.25));
  const chromaOf = (index: number, depth: number) => {
    // 옅은 배경이 형광색이 되지 않게 막는다.
    if (index < anchor) return Math.min((base.c * STEP_CHROMA[index]!) / anchorChroma, 0.02 + 0.035 * index);
    // 노랑처럼 옅은 단계에서 이미 선명한 색은 바로 아래 단계가 탁해지지 않게 받은 채도에서 천천히 줄인다.
    return Math.max(peak * STEP_CHROMA[index]!, base.c * (1 - 0.45 * depth));
  };
  const entries = PALETTE_STEPS.map((step, index) => {
    if (index === anchor) return [step, hex];
    const l = Math.min(1, Math.max(0, lightnessOf(index)));
    const depth = index > anchor ? (index - anchor) / (STEP_LIGHTNESS.length - 1 - anchor) : 0;
    return [step, toHex({ l, c: chromaOf(index, depth), h: darkerHue(base.h, depth) })];
  });
  return Object.fromEntries(entries) as Palette;
}
