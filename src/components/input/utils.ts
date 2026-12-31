import { CONTROL_TEXT_CLASS } from "@/components/_shared/form-size-tokens";
import { cn } from "@/lib/utils";

import type { InputSize, InputVariant } from "./types";

/** 공용 상자 클래스가 `box`에만 정해 둔 바탕, 오류, 비활성을 line, big, hero의 상자에 더한다. */
export const getLegacyBoxClasses = (variant: InputVariant, hasError: boolean, disabled: boolean): string =>
  cn(
    "bg-bg-surface text-fg-default transition-all duration-control ease-out focus-within:outline-hidden",
    // 높이가 정해져 있어 여백이 없어도 가운데에 놓인다. 여백을 없애면 입력이 상자를 꽉 채운다.
    variant === "line" ? "text-sm" : "py-0",
    hasError && "border-border-danger focus-within:border-border-danger focus-within:ring-control focus-within:ring-focus-danger",
    disabled && "border-border-subtle bg-bg-disabled",
  );

/**
 * input 엘리먼트 자체의 텍스트/배경 클래스.
 */
export const getInputClasses = (
  variant: InputVariant,
  hasError: boolean,
  disabled: boolean,
  filled: boolean,
  size: InputSize = "medium",
): string => {
  const fontSize = CONTROL_TEXT_CLASS[size];
  const base = `w-full bg-transparent ${fontSize} focus:outline-hidden disabled:cursor-not-allowed`;

  if (variant !== "box") {
    // 색, 정렬, 대소문자는 className이 걸리는 바깥 상자에서 물려받는다. line은 상자의 위아래 여백까지 덮어, 그 자리를 눌러도 포커스가 간다.
    return cn(
      "w-full min-w-0 self-stretch bg-transparent text-inherit [text-align:inherit] [text-transform:inherit] placeholder:text-fg-subtle focus:outline-hidden disabled:cursor-not-allowed disabled:text-fg-disabled disabled:placeholder:text-fg-disabled",
      variant === "line" && "-my-2 py-2",
    );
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
