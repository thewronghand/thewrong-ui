import type {
  ButtonAppearance,
  ButtonDisplay,
  ButtonSize,
  ButtonVariant,
} from "./types";

// 테마가 더한 variant는 primary 모양 위에 테마의 규칙을 얹는다.
const LESS_PROMINENT: readonly ButtonVariant[] = ["secondary", "tertiary", "danger"];

// data-pending:은 disabled:와 같은 모양을 쓴다 — 로딩·연타 방지 중에는 네이티브 disabled가 아니기 때문이다.
export const getButtonColorClasses = (
  variant: ButtonVariant = "primary",
  appearance: ButtonAppearance = "filled",
): string => {
  const map: Record<ButtonVariant, Record<ButtonAppearance, string>> = {
    primary: {
      link: "border-transparent bg-transparent text-primary-fg disabled:text-fg-disabled aria-disabled:text-fg-disabled data-pending:text-fg-disabled",
      filled:
        "border-transparent bg-primary text-fg-on-primary hover:bg-primary-hover active:bg-primary-active disabled:bg-bg-disabled disabled:text-fg-disabled data-pending:bg-bg-disabled data-pending:text-fg-disabled",
      outlined:
        "bg-bg-surface text-fg-default border-border-default hover:bg-bg-subtle active:bg-bg-muted disabled:text-fg-disabled disabled:border-border-subtle disabled:bg-transparent data-pending:text-fg-disabled data-pending:border-border-subtle data-pending:bg-transparent",
      transparent:
        "border-transparent bg-transparent text-fg-default hover:bg-bg-subtle active:bg-bg-muted disabled:bg-transparent disabled:text-fg-disabled data-pending:text-fg-disabled",
    },
    secondary: {
      link: "border-transparent bg-transparent text-fg-muted hover:text-fg-default active:text-fg-default disabled:text-fg-disabled aria-disabled:text-fg-disabled data-pending:text-fg-disabled",
      filled:
        "border-transparent bg-primary-subtle text-primary-fg hover:bg-button-secondary-hover active:bg-button-secondary-active disabled:bg-bg-disabled disabled:text-fg-disabled data-pending:bg-bg-disabled data-pending:text-fg-disabled",
      outlined:
        "bg-bg-surface text-fg-muted border-border-subtle hover:bg-bg-subtle active:bg-bg-muted disabled:text-fg-disabled disabled:border-border-faint disabled:bg-transparent data-pending:text-fg-disabled data-pending:border-border-faint data-pending:bg-transparent",
      transparent:
        "border-transparent bg-transparent text-fg-muted hover:bg-bg-subtle active:bg-bg-muted disabled:bg-transparent disabled:text-fg-disabled data-pending:text-fg-disabled",
    },
    tertiary: {
      link: "border-transparent bg-transparent text-fg-subtle hover:text-fg-default active:text-fg-default disabled:text-fg-disabled aria-disabled:text-fg-disabled data-pending:text-fg-disabled",
      filled:
        "border-transparent bg-bg-subtle text-fg-muted hover:bg-bg-muted active:bg-bg-disabled disabled:bg-bg-page disabled:text-fg-disabled data-pending:bg-bg-page data-pending:text-fg-disabled",
      outlined:
        "bg-bg-surface text-fg-subtle border-border-subtle hover:bg-bg-page active:bg-bg-subtle disabled:text-fg-disabled disabled:border-border-faint disabled:bg-transparent data-pending:text-fg-disabled data-pending:border-border-faint data-pending:bg-transparent",
      transparent:
        "border-transparent bg-transparent text-fg-subtle hover:bg-bg-page active:bg-bg-subtle disabled:bg-transparent disabled:text-fg-disabled data-pending:text-fg-disabled",
    },
    danger: {
      link: "border-transparent bg-transparent text-error-fg disabled:text-fg-disabled aria-disabled:text-fg-disabled data-pending:text-fg-disabled",
      filled:
        "border-transparent bg-error text-fg-on-error hover:bg-error-hover active:bg-error-active disabled:bg-bg-disabled disabled:text-fg-disabled data-pending:bg-bg-disabled data-pending:text-fg-disabled",
      outlined:
        "bg-bg-surface text-error-fg border-border-danger hover:bg-error-subtle active:bg-error-muted disabled:text-error-border disabled:border-error-border disabled:bg-transparent data-pending:text-error-border data-pending:border-error-border data-pending:bg-transparent",
      transparent:
        "border-transparent bg-transparent text-error-fg hover:bg-error-subtle active:bg-error-muted disabled:bg-transparent disabled:text-error-border data-pending:text-error-border",
    },
  };
  return (map[variant] ?? map.primary)[appearance];
};

export const getButtonSizeClasses = (size: ButtonSize = "medium"): string => {
  const map: Record<ButtonSize, string> = {
    mini: "h-control-mini px-control-pad-mini text-control-mini gap-button-mini rounded-control-mini",
    small: "h-control-small px-control-pad-small text-control-small gap-button-small rounded-control-small",
    medium: "h-control-medium px-control-pad-medium text-control-medium gap-button-medium rounded-control-medium",
    large: "h-control-large px-control-pad-large text-control-large gap-button-large rounded-control-large",
  };
  return map[size];
};

export const getButtonDisplayClasses = (
  display: ButtonDisplay = "inline",
): string => {
  const map: Record<ButtonDisplay, string> = {
    inline: "inline-flex",
    block: "flex w-full",
  };
  return map[display];
};

export const getButtonBaseClasses = (
  appearance: ButtonAppearance = "filled",
  variant: ButtonVariant = "primary",
): string => {
  // 어두워지는 primary 버튼의 눌림 상태에서도 링이 표면색 띠와 맞닿는다.
  const focusPosition = appearance === "link"
    ? "box-decoration-clone focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
    : appearance === "filled" && !LESS_PROMINENT.includes(variant)
      ? "focus-visible:ring-offset-2 focus-visible:ring-offset-bg-surface"
      : "focus-visible:ring-inset";
  return `items-center justify-center ${appearance === "link" ? "" : "font-control-action "}border-button transition-colors duration-button ease-button outline-none focus-visible:ring-button ${focusPosition} disabled:cursor-not-allowed data-pending:pointer-events-none`;
};

export const getButtonFocusRing = (
  variant: ButtonVariant = "primary",
  appearance: ButtonAppearance = "filled",
): string => {
  if (appearance === "link") return "focus-visible:ring-primary-fg";
  const map: Record<ButtonVariant, string> = {
    primary: "focus-visible:ring-focus-primary",
    secondary: "focus-visible:ring-focus-primary",
    tertiary: "focus-visible:ring-border-default",
    danger: "focus-visible:ring-focus-danger",
  };
  return map[variant] ?? map.primary;
};
