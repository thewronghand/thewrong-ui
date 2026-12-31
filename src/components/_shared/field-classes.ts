/**
 * 필드의 상자, 라벨, 도움말 클래스. Input과 같은 모양을 쓰는 컴포넌트(Select·MultiSelect·Autocomplete·TagInput)가 함께 쓴다.
 */
import type { FormFieldSize } from "./form-size-tokens";

/** 필드의 모양. line/big/hero는 레거시다. */
export type FormFieldVariant = "box" | "line" | "big" | "hero";

// size 토큰은 Button/Select/Textarea와 정렬: 같은 size에서 동일 height/rounded/horizontal padding.
// height는 명시(h-*) — padding 기반은 line-height에 따라 흔들려 Button과 정렬이 깨진다.
const BOX_BASE_BY_SIZE: Record<FormFieldSize, string> = {
  large:
    "h-control-large rounded-control-large border-control px-control-pad-large transition-colors focus-within:outline-hidden",
  medium:
    "h-control-medium rounded-control-medium border-control px-control-pad-medium transition-colors focus-within:outline-hidden",
  small:
    "h-control-small rounded-control-small border-control px-control-pad-small transition-colors focus-within:outline-hidden",
  mini: "h-control-mini rounded-control-mini border-control px-control-pad-mini transition-colors focus-within:outline-hidden",
};

/**
 * variant에 따른 상자(테두리와 배경을 그리는 요소) 클래스 매핑.
 * box variant는 새 디자인 적용. line/big/hero는 레거시.
 */
export const getFieldVariantClasses = (
  variant: FormFieldVariant,
  hasError: boolean,
  disabled: boolean,
  size: FormFieldSize = "medium",
): string => {
  if (variant === "box") {
    const base = BOX_BASE_BY_SIZE[size];
    if (disabled) {
      return [
        base,
        "bg-bg-disabled border-border-subtle",
      ].join(" ");
    }
    if (hasError) {
      return [base, "bg-bg-surface border-border-danger focus-within:ring-control focus-within:ring-focus-danger"].join(" ");
    }
    return [
      base,
      "bg-bg-surface border-border-subtle focus-within:border-border-primary",
    ].join(" ");
  }

  // 레거시 variant. 배경은 정하지 않는다. Input은 스스로 깔고, Select와 MultiSelect는 테마가 깔지 않으면 뒤가 비친다.
  const variantMap: Record<FormFieldVariant, string> = {
    box: "",
    line: "border-b-2 border-border-subtle px-0 py-2 focus-within:border-primary-indicator focus-within:ring-0",
    big: "border-2 border-border-subtle rounded px-5 py-4 text-lg focus-within:border-primary-indicator focus-within:ring-control focus-within:ring-primary-indicator focus-within:ring-offset-0 h-[52px]",
    hero: "border-2 border-border-subtle rounded px-6 py-5 text-xl font-semibold focus-within:border-primary-indicator focus-within:ring-control focus-within:ring-primary-indicator focus-within:ring-offset-0 h-[64px]",
  };
  return variantMap[variant];
};

/** 읽기 전용인 상자의 배경. 오류의 테두리와 함께 쓸 수 있다. 비활성이 이긴다. */
export const getReadOnlyFieldClass = (readOnly: boolean | undefined, disabled: boolean | undefined): string => (readOnly && !disabled ? "bg-bg-subtle" : "");

/**
 * Trailing 영역(아이콘/clear/라벨) 색상 — 상태에 따라.
 */
export const getFieldTrailingIconColor = (
  hasError: boolean,
  disabled: boolean,
  filledOrFocused: boolean,
): string => {
  if (disabled) return "text-fg-disabled";
  if (hasError) return "text-fg-danger";
  if (filledOrFocused) return "text-fg-muted";
  return "text-fg-subtle";
};

export const getFieldContainerClasses = (): string => "w-full";

export const getFieldLabelClasses = (
  _variant: FormFieldVariant,
  hasError: boolean,
): string => {
  return [
    "block text-xs font-medium mb-2",
    hasError ? "text-fg-danger" : "text-fg-muted",
  ].join(" ");
};

export const getFieldHelpClasses = (hasError: boolean): string => {
  return [
    "mt-2 text-sm",
    hasError ? "text-fg-danger" : "text-fg-muted",
  ].join(" ");
};
