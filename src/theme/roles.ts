import {
  contrast,
  createPalette,
  mix,
  normalizeHex,
  PALETTE_STEPS,
  shiftLightness,
  tint,
  toOklch,
  type Palette,
  type PaletteStep,
} from "./color";
import type { ThemeMode } from "./contrast";
import { BASE_COLORS, type ThemeToken } from "./tokens";

export type Colors = Partial<Record<ThemeToken, string>>;
/** 역할 색이 놓일 배경. 중립색이나 직접 적은 토큰으로 바뀐 값이 들어 있다. */
export type Surfaces = Readonly<Record<keyof typeof BASE_COLORS.light, string>>;
export type StatusName = "success" | "warning" | "error" | "info";

const DARK_TEXT = "#030712";
const alpha = (hex: string, ratio: number) => `${hex}${Math.round(ratio * 255).toString(16).padStart(2, "0")}`;

/** 채움 위의 글자색과, 그 글자를 읽을 수 있는 hover·active 색. */
function fillStates(fill: string) {
  const moves = [
    [-0.05, -0.1],
    [0.05, 0.1],
    // 거의 검정이면 조금 밝혀서는 차이가 보이지 않는다.
    [0.18, 0.26],
  ] as const;
  // 밝은 채움 위에서는 새까만 글자 대신 채움과 같은 색조의 짙은 글자를 먼저 쓴다.
  for (const text of ["#ffffff", createPalette(fill)[950], DARK_TEXT, "#000000"])
    for (const [hoverShift, activeShift] of moves) {
      const hover = shiftLightness(fill, hoverShift);
      const active = shiftLightness(fill, activeShift);
      const isDistinct = new Set([fill, hover, active]).size === 3;
      if (isDistinct && [fill, hover, active].every((color) => contrast(text, color) >= 4.5)) return { text, hover, active };
    }
  // 어느 글자색으로도 세 상태를 모두 지킬 수 없는 중간 밝기. 기본 상태를 지키고 나머지는 덜 움직인다.
  const text = contrast("#ffffff", fill) >= 4.5 ? "#ffffff" : "#000000";
  const shift = text === "#ffffff" ? -0.03 : 0.03;
  return { text, hover: shiftLightness(fill, shift), active: shiftLightness(fill, shift * 2) };
}

/** 후보 단계를 차례로 보고 모든 배경에서 최소 대비를 지키는 첫 색을 고른다. */
function pick(palette: Palette, steps: readonly PaletteStep[], backgrounds: readonly string[], minimum: number): string {
  const passed = steps.find((step) => backgrounds.every((background) => contrast(palette[step], background) >= minimum));
  return palette[passed ?? steps[steps.length - 1]!];
}

const DARKER = PALETTE_STEPS;
const LIGHTER = [...PALETTE_STEPS].reverse();
const from = (steps: readonly PaletteStep[], start: PaletteStep) => steps.slice(steps.indexOf(start));

/** 거의 검정인 색은 다크 화면에서 채움이 배경에 묻힌다. */
const visibleFill = (mode: ThemeMode, color: string, palette: Palette, surfaces: Surfaces) =>
  mode === "light" || contrast(color, surfaces["--color-bg-surface"]) >= 1.5 ? color : palette[200];

/** 기본 테마에서 회색 계열인 값. 중립색을 바꾸면 이 색들이 함께 물든다. */
const GRAYS: ReadonlySet<string> = new Set([
  "#f9fafb", "#f3f4f6", "#e5e7eb", "#d1d5db", "#9ca3af", "#6b7280", "#4b5563", "#374151", "#1f2937", "#111827", "#030712",
]);

/**
 * 중립색 하나로 배경, 테두리, 글자, 아이콘의 회색을 모두 물들인다.
 * 밝기를 지켜 글자와 배경의 대비를 유지한다. 받은 색이 선명할수록 더 진하게 물든다.
 */
export function neutralColors(mode: ThemeMode, neutral: string): Colors {
  const { c: chroma, h: hue } = toOklch(normalizeHex(neutral));
  // 어두운 면은 파랑 계열일 때만 깊어 보인다. 노랑이나 분홍으로 물들이면 흙빛이 되므로 훨씬 옅게 둔다.
  const awayFromBlue = Math.min(1, Math.abs(((hue - 250 + 540) % 360) - 180) / 70);
  const tinted = (hex: string) => {
    const { l: lightness } = toOklch(hex);
    // 아주 밝거나 어두운 면은 조금만, 중간 밝기는 더 물들인다.
    const middle = Math.sin(Math.PI * lightness);
    const strength = lightness < 0.5 ? 1 - 0.7 * awayFromBlue : 1 - 0.35 * awayFromBlue;
    return tint(hex, hue, Math.min(chroma * (0.3 + 0.35 * middle), 0.018 + 0.03 * middle) * strength);
  };
  const colors: Colors = {};
  for (const [name, value] of Object.entries(BASE_COLORS[mode]) as [ThemeToken, string][])
    if (GRAYS.has(value)) colors[name] = tinted(value);
  if (mode === "light") {
    // 흰색은 물들지 않는다. 페이지만 조금 내려 흰 카드가 떠 보이게 하고, 옅은 면은 페이지와 겹치지 않게 한 단계 더 내린다.
    colors["--color-bg-page"] = tinted("#fafafa");
    colors["--color-bg-faint"] = tinted("#f6f6f6");
    // 기본값은 옅은 면 위에서 4.5:1에 조금 못 미친다.
    colors["--color-fg-subtle"] = tinted("#656c79");
  } else {
    // 버튼과 비활성 칸의 면이 카드에서 덩어리처럼 떠 보이지 않게 한 단계 내린다.
    for (const name of ["bg-subtle", "bg-faint", "bg-disabled", "bg-table-row-hover"] as const) colors[`--color-${name}`] = tinted("#2d3746");
    colors["--color-bg-muted"] = tinted("#3b4656");
  }
  return colors;
}

/** 상태 색 하나로 채움, 옅은 배경, 테두리, 글자와 토스트 아이콘 색을 정한다. */
export function statusColors(mode: ThemeMode, status: StatusName, seed: string, surfaces: Surfaces): Colors {
  const palette = createPalette(seed);
  const isLight = mode === "light";
  const page = surfaces["--color-bg-page"];
  const surface = surfaces["--color-bg-surface"];
  // 다크에서는 짙은 원색 대신 카드에 상태 색을 옅게 겹친 색을 쓴다. 배경의 색조와 이어져 튀지 않는다.
  const subtle = isLight ? palette[50] : mix(surface, palette[600], 0.2);
  const border = isLight ? palette[300] : mix(surface, palette[600], 0.5);
  const steps = isLight ? DARKER : LIGHTER;
  // 위험 버튼은 누르는 동안 한 단계 진한 배경 위에 글자를 둔다.
  const muted = isLight ? palette[100] : mix(surface, palette[600], 0.3);
  const backgrounds = [page, surface, subtle, ...(status === "error" ? [muted] : [])];
  const foreground = pick(palette, from(steps, isLight ? 600 : 400), backgrounds, 4.5);
  const fill = visibleFill(mode, normalizeHex(seed), palette, surfaces);
  const { text, hover, active } = fillStates(fill);
  const toast = pick(palette, from(LIGHTER, 400), [surfaces["--color-bg-toast"]], 3);
  if (status !== "error")
    return {
      [`--color-${status}`]: fill,
      [`--color-fg-on-${status}`]: text,
      [`--color-${status}-subtle`]: subtle,
      [`--color-${status}-border`]: border,
      [`--color-${status}-fg`]: foreground,
      [`--color-toast-tone-${status}`]: toast,
    };
  return {
    "--color-error": fill,
    "--color-fg-on-error": text,
    "--color-error-hover": hover,
    "--color-error-active": active,
    "--color-error-subtle": subtle,
    "--color-error-surface": subtle,
    "--color-error-muted": muted,
    "--color-error-border": border,
    "--color-error-fg": foreground,
    "--color-fg-danger": foreground,
    "--color-fg-danger-placeholder": foreground,
    "--color-border-danger": contrast(fill, surface) >= 3 ? fill : foreground,
    "--color-toast-tone-danger": toast,
  };
}

/** 강조색 하나로 라이트나 다크의 강조 역할 색을 모두 정한다. */
export function accentColors(mode: ThemeMode, accent: string, surfaces: Surfaces): Colors {
  const palette = createPalette(accent);
  const planes = [surfaces["--color-bg-page"], surfaces["--color-bg-surface"]];
  const neutrals = [
    ...planes,
    surfaces["--color-bg-subtle"],
    surfaces["--color-bg-table-header"],
    surfaces["--color-bg-table-row-odd"],
    surfaces["--color-bg-table-row-hover"],
  ];
  const isLight = mode === "light";
  const primary = visibleFill(mode, normalizeHex(accent), palette, surfaces);
  const { text, hover, active } = fillStates(primary);
  // 물든 페이지 위에서는 가장 옅은 단계가 배경에 묻힌다.
  const isBlended = isLight && contrast(palette[50], surfaces["--color-bg-page"]) < 1.05 && surfaces["--color-bg-page"] !== "#ffffff";
  const subtle = isLight ? palette[isBlended ? 100 : 50] : mix(surfaces["--color-bg-surface"], palette[500], 0.18);
  const selected = isLight ? [palette[50], palette[100]] as const : [mix(surfaces["--color-bg-page"], palette[500], 0.18), mix(surfaces["--color-bg-page"], palette[500], 0.28)] as const;
  const steps = isLight ? DARKER : LIGHTER;
  const foreground = pick(palette, from(steps, isLight ? 600 : 300), [...planes, subtle], 4.5);
  const focus = pick(palette, from(steps, isLight ? 800 : 300), [...neutrals, ...selected], 3);
  return {
    "--color-primary": primary,
    "--color-primary-hover": hover,
    "--color-primary-active": active,
    "--color-fg-on-primary": text,
    "--color-primary-indicator": contrast(primary, surfaces["--color-bg-surface"]) >= 3 ? "var(--color-primary)" : foreground,
    "--color-primary-fg": foreground,
    "--color-primary-subtle": subtle,
    "--color-primary-border": palette[300],
    "--color-border-primary": palette[300],
    "--color-focus-primary": focus,
    "--color-fg-accent": pick(palette, from(steps, isLight ? 800 : 300), neutrals, 4.5),
    "--color-bg-table-row-selected": selected[0],
    "--color-bg-table-row-selected-hover": selected[1],
    "--color-button-secondary-hover": alpha(palette[300], 0.2),
    "--color-button-secondary-active": alpha(palette[300], 0.3),
    "--color-icon-button-primary-active": alpha(isLight ? palette[50] : palette[950], 0.7),
    "--color-input-clear-ring": alpha(palette[300], 0.4),
  };
}
