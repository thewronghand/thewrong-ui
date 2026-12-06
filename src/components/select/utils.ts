import { CONTROL_TEXT_CLASS } from "@/components/_shared/form-size-tokens";

import { cn } from "@/lib/utils";

import type { SelectSize, SelectVariant } from "./types";

// size 토큰은 Button/Input/Textarea와 정렬: 같은 size에서 동일 height/rounded/horizontal padding.
const BOX_BASE_BY_SIZE: Record<SelectSize, string> = {
  large:
    "h-control-large rounded-control-large border-control px-control-pad-large transition-colors focus-within:outline-hidden",
  medium:
    "h-control-medium rounded-control-medium border-control px-control-pad-medium transition-colors focus-within:outline-hidden",
  small:
    "h-control-small rounded-control-small border-control px-control-pad-small transition-colors focus-within:outline-hidden",
  mini:
    "h-control-mini rounded-control-mini border-control px-control-pad-mini transition-colors focus-within:outline-hidden",
};

/**
 * Select Variant에 따른 컨테이너 클래스. 2026 리디자인 box variant는 Button/Input과 동일 토큰.
 * line/big/hero는 레거시 — Input과 동일하게 추후 정리.
 */
export const getSelectVariantClasses = (
  variant: SelectVariant,
  hasError: boolean = false,
  disabled: boolean = false,
  size: SelectSize = "medium",
): string => {
  if (variant === "box") {
    const BOX_BASE = BOX_BASE_BY_SIZE[size];
    if (disabled) {
      return [
        BOX_BASE,
        "bg-bg-disabled border-border-subtle",
      ].join(" ");
    }
    if (hasError) {
      return [BOX_BASE, "bg-bg-surface border-border-danger"].join(" ");
    }
    return [
      BOX_BASE,
      "bg-bg-surface border-border-subtle focus-within:border-border-primary",
    ].join(" ");
  }

  // 레거시 variant — 기존 로직 유지
  const variantMap: Record<SelectVariant, string> = {
    box: "",
    line: "border-b-2 border-border-subtle px-0 py-2 pr-0 focus:border-primary focus:ring-0",
    big: "border-2 border-border-subtle rounded pl-5 pr-5 py-0 text-lg focus:border-primary focus:ring-control focus:ring-primary focus:ring-offset-0 h-[52px] leading-[52px]",
    hero: "border-2 border-border-subtle rounded pl-6 pr-6 py-0 text-xl font-semibold focus:border-primary focus:ring-control focus:ring-primary focus:ring-offset-0 h-[64px] leading-[64px]",
  };
  return variantMap[variant];
};

/**
 * Select의 텍스트 토큰 — Input과 동일한 색 위계.
 * disabled / error / filled / placeholder 4단계.
 */
export const getSelectBaseClasses = (
  variant: SelectVariant = "box",
  hasError: boolean = false,
  disabled: boolean = false,
  filled: boolean = false,
  size: SelectSize = "medium",
): string => {
  // 폰트 사이즈는 size 토큰을 따라간다 — Button/Input/Textarea와 동일 위계.
  const fontSize = CONTROL_TEXT_CLASS[size];
  const base = `w-full bg-transparent ${fontSize} focus:outline-hidden disabled:cursor-not-allowed appearance-none`;

  if (variant !== "box") {
    return [
      "w-full bg-bg-surface text-sm text-fg-default transition-all duration-200 ease-out focus:outline-hidden disabled:bg-bg-disabled disabled:text-fg-disabled disabled:cursor-not-allowed disabled:border-border-subtle appearance-none",
    ].join(" ");
  }

  if (disabled) {
    return [base, "text-fg-disabled placeholder:text-fg-disabled"].join(
      " ",
    );
  }
  if (hasError) {
    return [base, "text-fg-danger placeholder:text-fg-danger-placeholder"].join(" ");
  }
  if (filled) {
    return [base, "text-fg-default placeholder:text-fg-subtle"].join(
      " ",
    );
  }
  return [base, "text-fg-subtle placeholder:text-fg-subtle"].join(" ");
};

/** trailing chevron 색 — Input의 trailing icon과 동일 위계. */
export const getSelectTrailingIconColor = (
  hasError: boolean,
  disabled: boolean,
  filledOrFocused: boolean,
): string => {
  if (disabled) return "text-fg-disabled";
  if (hasError) return "text-fg-danger";
  if (filledOrFocused) return "text-fg-muted";
  return "text-fg-subtle";
};

export const getSelectContainerClasses = (): string => "w-full";

export const getSelectLabelClasses = (
  _variant: SelectVariant,
  hasError: boolean,
): string => {
  return [
    "block text-xs font-medium mb-2",
    hasError ? "text-fg-danger" : "text-fg-muted",
  ].join(" ");
};

export const getSelectHelpClasses = (hasError: boolean): string => {
  return [
    "mt-2 text-sm",
    hasError ? "text-fg-danger" : "text-fg-muted",
  ].join(" ");
};

const FLOATING_LABEL_LEFT: Record<SelectSize, string> = {
  mini: "left-control-pad-mini",
  small: "left-control-pad-small",
  medium: "left-control-pad-medium",
  large: "left-control-pad-large",
};

/**
 * labelOption="floating"(box variant)의 라벨 클래스. 트리거를 감싼 `group/select-floating relative` 래퍼 기준 절대 위치.
 * - 쉬는 상태: 필드 세로 가운데, 필드 글자 크기(placeholder 자리). 폭 상한은 Select가 트리거 텍스트 영역을
 *   재서 인라인 maxWidth로 준다(suffix·trailingIcon·badge 슬롯과 겹치지 않게).
 * - 떠오른 상태: 위 테두리 위(top-0 -translate-y-1/2), text-xs, 테두리를 가리는 띠.
 *   값이 있거나 열림이면 JS(`floated`)로, 포커스만이면 이름 있는 그룹 `group-focus-within/select-floating:`으로
 *   떠오른다 — 이름 없는 group은 소비자 조상의 `.group` 포커스에도 반응하므로 쓰지 않는다.
 * - 폭 상한 클래스 `max-w-[calc(100%-2.5rem)]`은 측정 전(첫 페인트·SSR)과 떠오른 상태의 기본값이다.
 *   2.5rem = 오른쪽 패딩(최대 20px, large) + chevron(최대 20px) 정도를 비우는 값.
 * - 띠: 위쪽 절반은 bg-bg-surface(필드 바깥 배경 가정), 아래쪽 절반은 필드 배경(비활성이면 bg-disabled).
 */
export const getSelectFloatingLabelClasses = ({
  size,
  floated,
  hasError,
  disabled,
}: {
  size: SelectSize;
  floated: boolean;
  hasError: boolean;
  disabled: boolean;
}): string => {
  const band = disabled
    ? "bg-linear-to-b from-bg-surface from-50% to-bg-disabled to-50%"
    : "bg-bg-surface";
  const floatedColor = disabled
    ? "text-fg-disabled"
    : hasError
      ? "text-fg-danger"
      : "text-fg-muted";
  return cn(
    "pointer-events-none absolute -translate-y-1/2 -ml-1 max-w-[calc(100%-2.5rem)] truncate px-1 transition-[top,font-size,color] duration-control ease-control",
    FLOATING_LABEL_LEFT[size],
    floated
      ? cn("top-0 text-xs", band, floatedColor)
      : cn(
          "top-1/2",
          CONTROL_TEXT_CLASS[size],
          disabled
            ? "text-fg-disabled"
            : hasError
              ? "text-fg-danger"
              : "text-fg-subtle",
          // 포커스만 받아도 떠오른다(비활성은 포커스를 받지 않는다).
          "group-focus-within/select-floating:top-0 group-focus-within/select-floating:text-xs group-focus-within/select-floating:bg-bg-surface",
          !hasError && "group-focus-within/select-floating:text-fg-muted",
        ),
    // 글자 크기 클래스(text-*)가 줄높이도 정하므로 tailwind-merge가 앞의 leading을 지운다. 마지막에 둔다.
    "leading-none",
  );
};
