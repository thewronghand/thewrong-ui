import {
  BUTTON_BASE_CLASS,
  type ButtonRole,
  getButtonBoxClasses,
  resolveButtonRole,
} from "@/components/_shared/button-look";
import { cn } from "@/lib/utils";

import type {
  ButtonAppearance,
  ButtonDisplay,
  ButtonSize,
  ButtonVariant,
} from "./types";

export const getButtonSizeClasses = (size: ButtonSize): string => {
  const map: Record<ButtonSize, string> = {
    mini: "h-control-mini px-control-pad-mini text-control-mini gap-button-mini rounded-control-mini",
    small: "h-control-small px-control-pad-small text-control-small gap-button-small rounded-control-small",
    medium: "h-control-medium px-control-pad-medium text-control-medium gap-button-medium rounded-control-medium",
    large: "h-control-large px-control-pad-large text-control-large gap-button-large rounded-control-large",
  };
  return map[size];
};

const DISPLAY_CLASS: Record<ButtonDisplay, string> = {
  inline: "inline-flex",
  block: "flex w-full",
};

const LINK_COLOR_CLASS: Record<ButtonRole | "inherit", string> = {
  primary: "text-primary-fg disabled:text-fg-disabled aria-disabled:text-fg-disabled data-pending:text-fg-disabled",
  secondary: "text-fg-muted hover:text-fg-default active:text-fg-default disabled:text-fg-disabled aria-disabled:text-fg-disabled data-pending:text-fg-disabled",
  tertiary: "text-fg-subtle hover:text-fg-default active:text-fg-default disabled:text-fg-disabled aria-disabled:text-fg-disabled data-pending:text-fg-disabled",
  danger: "text-error-fg disabled:text-fg-disabled aria-disabled:text-fg-disabled data-pending:text-fg-disabled",
  inherit: "text-inherit",
};

const LINK_CLASS =
  "box-decoration-clone focus-visible:ring-offset-2 focus-visible:ring-offset-transparent border-transparent bg-transparent h-auto min-w-0 border-0 p-0 align-baseline text-start underline hover:decoration-2 hover:underline-offset-2 active:decoration-[3px] active:underline-offset-4 text-[length:inherit] leading-[inherit] font-[inherit] inline focus-visible:ring-primary-fg";

interface ButtonLook {
  variant: ButtonVariant;
  appearance: ButtonAppearance;
  color: "inherit" | undefined;
  size: ButtonSize;
  display: ButtonDisplay;
  /** 비활성이거나 잠시 막혔는지. 글자 모양은 밑줄을 지워 알린다. */
  isBlocked: boolean;
}

/** 문장 속 글자로 그리는 `link`와 상자로 그리는 나머지는 여기서 갈린다. link는 크기와 배치를 쓰지 않는다. */
export const getButtonLookClasses = ({ variant, appearance, color, size, display, isBlocked }: ButtonLook): string =>
  appearance === "link"
    ? cn(BUTTON_BASE_CLASS, LINK_CLASS, LINK_COLOR_CLASS[color === "inherit" ? color : resolveButtonRole(variant)], isBlocked && "no-underline")
    : cn(getButtonBoxClasses(variant, appearance), getButtonSizeClasses(size), DISPLAY_CLASS[display]);
