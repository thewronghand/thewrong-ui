/** Stack·Grid가 함께 쓰는 간격 이름. */
export type LayoutGap = "none" | "xsmall" | "small" | "medium" | "large" | "xlarge";

export const GAP_CLASS: Record<LayoutGap, string> = {
  none: "gap-0",
  xsmall: "gap-1",
  small: "gap-2",
  medium: "gap-4",
  large: "gap-6",
  xlarge: "gap-8",
};
