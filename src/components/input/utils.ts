import { CONTROL_TEXT_CLASS } from "@/components/_shared/form-size-tokens";

import type { InputSize, InputVariant } from "./types";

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
    return [
      "w-full bg-bg-surface text-sm text-fg-default placeholder:text-fg-subtle transition-all duration-control ease-out focus:outline-hidden disabled:bg-bg-disabled disabled:text-fg-disabled disabled:cursor-not-allowed disabled:border-border-subtle",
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
