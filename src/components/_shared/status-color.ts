/** 상태를 나타내는 색 이름. Badge의 color와 같은 뜻으로 쓴다. */
export type StatusColor =
  | "neutral"
  | "primary"
  | "success"
  | "warning"
  | "error"
  | "info";

/** 옅은 배경 + 같은 계열 글자·테두리. */
export const STATUS_WEAK_CLASS: Record<StatusColor, string> = {
  neutral: "bg-neutral-subtle text-neutral-fg border-neutral-border",
  primary: "bg-primary-subtle text-primary-fg border-primary-border",
  success: "bg-success-subtle text-success-fg border-success-border",
  warning: "bg-warning-subtle text-warning-fg border-warning-border",
  error: "bg-error-surface text-error-fg border-error-border",
  info: "bg-info-subtle text-info-fg border-info-border",
};

/** 점·막대처럼 색만 채우는 면. */
export const STATUS_FILL_CLASS: Record<StatusColor, string> = {
  neutral: "bg-neutral-fill",
  primary: "bg-primary-indicator",
  success: "bg-success",
  warning: "bg-warning",
  error: "bg-error",
  info: "bg-info",
};

/** 표면 위 글자·아이콘. */
export const STATUS_TEXT_CLASS: Record<StatusColor, string> = {
  neutral: "text-neutral-fg",
  primary: "text-primary-fg",
  success: "text-success-fg",
  warning: "text-warning-fg",
  error: "text-error-fg",
  info: "text-info-fg",
};
