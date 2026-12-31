/**
 * 상자로 그리는 버튼의 모양. Button과 IconButton이 함께 쓴다.
 */
import type { CustomVariant } from "@/theme";

const ROLES = ["primary", "secondary", "tertiary", "danger"] as const;

export type ButtonRole = (typeof ROLES)[number];
export type ButtonBoxAppearance = "filled" | "outlined" | "transparent";
/** 테마가 더한 이름까지 받는다. */
export type ButtonLookVariant = ButtonRole | CustomVariant<"button" | "icon-button">;

/** 테마가 더한 variant는 primary 모양 위에 테마의 규칙을 얹는다. */
export const resolveButtonRole = (variant: ButtonLookVariant): ButtonRole =>
  ROLES.find((role) => role === variant) ?? "primary";

// data-pending:은 disabled:와 같은 모양을 쓴다. 로딩·연타 방지 중에는 네이티브 disabled가 아니기 때문이다.
const COLOR_CLASS: Record<ButtonRole, Record<ButtonBoxAppearance, string>> = {
  primary: {
    filled:
      "border-transparent bg-primary text-fg-on-primary hover:bg-primary-hover active:bg-primary-active disabled:bg-bg-disabled disabled:text-fg-disabled data-pending:bg-bg-disabled data-pending:text-fg-disabled",
    outlined:
      "bg-bg-surface text-fg-default border-border-default hover:bg-bg-subtle active:bg-bg-muted disabled:text-fg-disabled disabled:border-border-subtle disabled:bg-transparent data-pending:text-fg-disabled data-pending:border-border-subtle data-pending:bg-transparent",
    transparent:
      "border-transparent bg-transparent text-fg-default hover:bg-bg-subtle active:bg-bg-muted disabled:bg-transparent disabled:text-fg-disabled data-pending:text-fg-disabled",
  },
  secondary: {
    filled:
      "border-transparent bg-primary-subtle text-primary-fg hover:bg-button-secondary-hover active:bg-button-secondary-active disabled:bg-bg-disabled disabled:text-fg-disabled data-pending:bg-bg-disabled data-pending:text-fg-disabled",
    outlined:
      "bg-bg-surface text-fg-muted border-border-subtle hover:bg-bg-subtle active:bg-bg-muted disabled:text-fg-disabled disabled:border-border-faint disabled:bg-transparent data-pending:text-fg-disabled data-pending:border-border-faint data-pending:bg-transparent",
    transparent:
      "border-transparent bg-transparent text-fg-muted hover:bg-bg-subtle active:bg-bg-muted disabled:bg-transparent disabled:text-fg-disabled data-pending:text-fg-disabled",
  },
  tertiary: {
    filled:
      "border-transparent bg-bg-subtle text-fg-muted hover:bg-bg-muted active:bg-bg-disabled disabled:bg-bg-page disabled:text-fg-disabled data-pending:bg-bg-page data-pending:text-fg-disabled",
    outlined:
      "bg-bg-surface text-fg-subtle border-border-subtle hover:bg-bg-page active:bg-bg-subtle disabled:text-fg-disabled disabled:border-border-faint disabled:bg-transparent data-pending:text-fg-disabled data-pending:border-border-faint data-pending:bg-transparent",
    transparent:
      "border-transparent bg-transparent text-fg-subtle hover:bg-bg-page active:bg-bg-subtle disabled:bg-transparent disabled:text-fg-disabled data-pending:text-fg-disabled",
  },
  danger: {
    filled:
      "border-transparent bg-error text-fg-on-error hover:bg-error-hover active:bg-error-active disabled:bg-bg-disabled disabled:text-fg-disabled data-pending:bg-bg-disabled data-pending:text-fg-disabled",
    outlined:
      "bg-bg-surface text-error-fg border-border-danger hover:bg-error-subtle active:bg-error-muted disabled:text-error-border disabled:border-error-border disabled:bg-transparent data-pending:text-error-border data-pending:border-error-border data-pending:bg-transparent",
    transparent:
      "border-transparent bg-transparent text-error-fg hover:bg-error-subtle active:bg-error-muted disabled:bg-transparent disabled:text-error-border data-pending:text-error-border",
  },
};

const FOCUS_RING_CLASS: Record<ButtonRole, string> = {
  primary: "focus-visible:ring-focus-primary",
  secondary: "focus-visible:ring-focus-primary",
  tertiary: "focus-visible:ring-border-default",
  danger: "focus-visible:ring-focus-danger",
};

/** 상자 모양과 글자 모양이 모두 까는 것. `data-hit-test`는 새는 클릭을 가리는 순간에만 붙어 막음을 걷는다(`button/use-click-leak.ts`). */
export const BUTTON_BASE_CLASS =
  "items-center justify-center border-button transition-colors duration-button ease-button outline-none focus-visible:ring-button disabled:cursor-not-allowed data-pending:not-data-hit-test:pointer-events-none";

/** 크기와 배치를 뺀 상자 모양(색, 테두리, 포커스 링). */
export const getButtonBoxClasses = (variant: ButtonLookVariant, appearance: ButtonBoxAppearance): string => {
  const role = resolveButtonRole(variant);
  return [
    BUTTON_BASE_CLASS,
    "font-control-action",
    // 어두워지는 primary 버튼의 눌림 상태에서도 링이 표면색 띠와 맞닿는다.
    appearance === "filled" && role === "primary"
      ? "focus-visible:ring-offset-2 focus-visible:ring-offset-bg-surface"
      : "focus-visible:ring-inset",
    COLOR_CLASS[role][appearance],
    FOCUS_RING_CLASS[role],
  ].join(" ");
};
