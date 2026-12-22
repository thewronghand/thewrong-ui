import { contrast, createPalette, normalizeHex, PALETTE_STEPS, shiftLightness } from "./color";
import type { ThemeMode } from "./contrast";
import type { Palette, PaletteStep } from "./color";
import { BASE_COLORS, type ThemeToken } from "./tokens";

type Colors = Partial<Record<ThemeToken, string>>;

const DARK_TEXT = "#030712";
const alpha = (hex: string, ratio: number) => `${hex}${Math.round(ratio * 255).toString(16).padStart(2, "0")}`;

/** 강조색 채움 위의 글자색과, 그 글자를 읽을 수 있는 hover·active 색. */
function fillStates(fill: string) {
  const moves = [
    [-0.05, -0.1],
    [0.05, 0.1],
    // 거의 검정이면 조금 밝혀서는 차이가 보이지 않는다.
    [0.18, 0.26],
  ] as const;
  for (const text of ["#ffffff", DARK_TEXT, "#000000"])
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

/** 정보 상태의 네 색. 강조색과 따로 정한다. */
export function infoColors(mode: ThemeMode, info: string): Colors {
  const base = BASE_COLORS[mode];
  const palette = createPalette(info);
  if (mode === "light")
    return {
      "--color-info": normalizeHex(info),
      "--color-info-subtle": palette[50],
      "--color-info-border": palette[300],
      "--color-info-fg": pick(palette, from(DARKER, 600), [base["--color-bg-surface"], palette[50]], 4.5),
      "--color-toast-tone-info": pick(palette, from(LIGHTER, 400), [base["--color-bg-toast"]], 3),
    };
  return {
    "--color-info": pick(palette, from(LIGHTER, 500), [base["--color-bg-surface"]], 3),
    "--color-info-subtle": palette[950],
    "--color-info-border": palette[700],
    "--color-info-fg": pick(palette, from(LIGHTER, 400), [base["--color-bg-surface"], palette[950]], 4.5),
    "--color-toast-tone-info": pick(palette, from(LIGHTER, 400), [base["--color-bg-toast"]], 3),
  };
}

/** 강조색 하나로 라이트나 다크의 강조 역할 색을 모두 정한다. */
export function accentColors(mode: ThemeMode, accent: string): Colors {
  const base = BASE_COLORS[mode];
  const palette = createPalette(accent);
  const surfaces = [base["--color-bg-page"], base["--color-bg-surface"]];
  const neutrals = [
    ...surfaces,
    base["--color-bg-subtle"],
    base["--color-bg-table-header"],
    base["--color-bg-table-row-odd"],
    base["--color-bg-table-row-hover"],
  ];
  const isLight = mode === "light";
  const exact = normalizeHex(accent);
  // 거의 검정인 강조색은 다크 화면에서 버튼이 배경에 묻힌다.
  const primary = isLight || contrast(exact, base["--color-bg-surface"]) >= 1.5 ? exact : palette[200];
  const { text, hover, active } = fillStates(primary);
  const subtle = isLight ? palette[50] : palette[950];
  const selected = isLight ? [palette[50], palette[100]] as const : [palette[950], palette[900]] as const;
  const steps = isLight ? DARKER : LIGHTER;
  const foreground = pick(palette, from(steps, isLight ? 600 : 300), [...surfaces, subtle], 4.5);
  const focus = pick(palette, from(steps, isLight ? 800 : 300), [...neutrals, ...selected], 3);
  return {
    "--color-primary": primary,
    "--color-primary-hover": hover,
    "--color-primary-active": active,
    "--color-fg-on-primary": text,
    "--color-primary-indicator": contrast(primary, base["--color-bg-surface"]) >= 3 ? "var(--color-primary)" : foreground,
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
