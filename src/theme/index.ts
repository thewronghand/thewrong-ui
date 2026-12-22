/**
 * 테마가 더한 variant의 이름. CLI가 만드는 `*-variants.d.ts`가 `"button brand": true`처럼 채운다.
 * 채운 이름은 `<Button variant="brand">`의 타입으로 이어진다.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- 소비자가 선언 병합으로 채운다
export interface CustomVariants {}

export type CustomVariant<S extends string> = {
  [K in keyof CustomVariants]: K extends `${S} ${infer Name}` ? Name : never;
}[keyof CustomVariants];

export { buildThemeCss, buildVariantTypes, describeContrastProblem, type ThemeCss } from "./build-css";
export { createPalette, PALETTE_STEPS, type Palette, type PaletteStep } from "./color";
export type { ContrastProblem, ThemeMode } from "./contrast";
export {
  defineTheme,
  type ComponentStyles,
  type SlotStyles,
  type StyleRule,
  type StyleState,
  type Theme,
  type ThemeCondition,
  type ThemeInput,
  type ThemeValue,
  type ThemeWhen,
} from "./define-theme";
export { ICONS, type IconName } from "./icons";
export { pixelIcon } from "./pixel-icon";
export { MOTION_PRESETS, RADIUS_PRESETS, type MotionPreset, type RadiusPreset, type TextScale } from "./shape";
export type { OpenSlotName, SlotName, SlotSelector } from "./slots";
export type { ThemeToken } from "./tokens";
