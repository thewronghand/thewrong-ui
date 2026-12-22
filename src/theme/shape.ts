/** 색이 아닌 값(반경, 글자 크기, 움직임)을 토큰으로 편다. */
import type { ThemeToken } from "./tokens";

type Shape = Partial<Record<ThemeToken, string>>;

export const RADIUS_PRESETS = ["none", "small", "medium", "large", "full"] as const;
export type RadiusPreset = (typeof RADIUS_PRESETS)[number];
export const MOTION_PRESETS = ["none", "fast", "normal", "slow"] as const;
export type MotionPreset = (typeof MOTION_PRESETS)[number];

export interface TextScale {
  /** 본문 기준 크기(px). 컨트롤과 표의 글자도 같은 비율로 바뀐다. @default 16 */
  base?: number;
  /** 제목이 한 단계 커질 때마다 곱하는 값. 생략하면 기본 간격을 쓴다. */
  ratio?: number;
}

const RADIUS_NAMES = ["control-mini", "control-small", "control-medium", "control-large", "surface", "badge", "checkbox", "toast", "sheet", "tooltip", "chip"];
const RADIUS_VALUES: Record<RadiusPreset, readonly number[]> = {
  none: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  small: [2, 3, 4, 4, 4, 2, 2, 4, 6, 2, 6],
  medium: [5, 7, 9, 10, 12, 5, 4, 12, 16, 6, 9999],
  large: [8, 11, 14, 16, 20, 8, 6, 18, 24, 10, 9999],
  full: [9999, 9999, 9999, 9999, 24, 9999, 6, 24, 28, 12, 9999],
};

/** 숫자는 중간 크기 컨트롤의 반경(px)이다. 나머지는 medium과 같은 비율로 맞춘다. */
export function radiusTokens(radius: RadiusPreset | number): Shape {
  const values =
    typeof radius === "number"
      ? // 칩은 각진 테마에서만 함께 각지고, 그 밖에는 알약 모양을 지킨다.
        RADIUS_VALUES.medium.map((value) => (value === 9999 ? (radius <= 4 ? Math.round(radius * 1.5) : value) : Math.round((value * radius) / 9)))
      : RADIUS_VALUES[radius];
  return Object.fromEntries(RADIUS_NAMES.map((name, index) => [`--radius-${name}`, `${values[index]}px`]));
}

const TEXT_STEPS = ["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl", "5xl"] as const;
const TEXT_SIZES = [12, 14, 16, 18, 20, 24, 30, 36, 48];
const LINE_HEIGHTS = [16 / 12, 20 / 14, 1.5, 28 / 18, 1.4, 32 / 24, 1.2, 40 / 36, 1];
/** 본문 크기를 따라가는 역할별 글자. */
const TEXT_ROLES = {
  "--text-control-mini": "xs",
  "--text-control-small": "sm",
  "--text-control-medium": "sm",
  "--text-control-large": "base",
  "--text-slot-badge-small": "xs",
  "--text-slot-badge-medium": "xs",
  "--text-slot-badge-large": "sm",
} as const;

export function textTokens({ base = 16, ratio }: TextScale): Shape {
  const half = (value: number) => Math.round(value * 2) / 2;
  const steps = TEXT_SIZES.map((size, index) => {
    // 작은 글자까지 비율을 따르면 읽기 어려울 만큼 작아진다. 비율은 본문보다 큰 단계에만 쓴다.
    const px = half(ratio !== undefined && index > 2 ? base * ratio ** (index - 2) : (size * base) / 16);
    return { size: `${px}px`, lineHeight: `${Math.round(px * LINE_HEIGHTS[index]!)}px` };
  });
  const tokens: Record<string, string> = {};
  const add = (name: string, step: { size: string; lineHeight: string }) => {
    tokens[name] = step.size;
    tokens[`${name}--line-height`] = step.lineHeight;
  };
  TEXT_STEPS.forEach((name, index) => add(`--text-${name}`, steps[index]!));
  for (const [name, step] of Object.entries(TEXT_ROLES)) add(name, steps[TEXT_STEPS.indexOf(step)]!);
  const mini = half((10 * base) / 16);
  add("--text-slot-badge-mini", { size: `${mini}px`, lineHeight: `${Math.round(mini * 1.4)}px` });
  tokens["--table-cell-font"] = steps[1]!.size;
  return tokens;
}

const MOTION_SCALES: Record<MotionPreset, number> = { none: 0, fast: 0.6, normal: 1, slow: 1.6 };
const DURATIONS = {
  "--default-transition-duration": 200,
  "--duration-fast": 150,
  "--duration-slow": 300,
  "--transition-duration-control": 200,
  "--transition-duration-button": 200,
};

/** 숫자는 기본 시간에 곱하는 배율이다. */
export function motionTokens(motion: MotionPreset | number): Shape {
  const scale = typeof motion === "number" ? motion : MOTION_SCALES[motion];
  return {
    ...Object.fromEntries(Object.entries(DURATIONS).map(([name, value]) => [name, `${Math.round(value * scale)}ms`])),
    "--motion-scale": String(scale),
  };
}
