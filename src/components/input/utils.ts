import { CONTROL_TEXT_CLASS } from "@/components/_shared/form-size-tokens";
import { cn } from "@/lib/utils";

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
    // 상자의 높이가 정해진 big과 hero는 꽉 채우고, line은 이 여백이 높이가 된다. 그래야 글자 위아래를 눌러도 포커스가 간다.
    return cn(
      "w-full min-w-0 self-stretch bg-transparent text-fg-default placeholder:text-fg-subtle focus:outline-hidden disabled:cursor-not-allowed disabled:text-fg-disabled disabled:placeholder:text-fg-disabled",
      variant === "line" && "py-2",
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
