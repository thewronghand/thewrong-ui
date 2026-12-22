import { forwardRef, type ComponentPropsWithoutRef } from "react";

import { cn } from "@/lib/utils";

export interface VisuallyHiddenProps extends ComponentPropsWithoutRef<"span"> {
  /** 안쪽에 포커스가 오면 보인다. 본문 바로가기 링크에 쓴다. @default false */
  isShownOnFocus?: boolean;
}

/**
 * 화면에는 숨기고 스크린리더에만 읽히는 글자.
 *
 * @example
 * ```tsx
 * <button><TrashIcon /><VisuallyHidden>삭제</VisuallyHidden></button>
 * ```
 */
export const VisuallyHidden = forwardRef<HTMLSpanElement, VisuallyHiddenProps>(
  ({ isShownOnFocus = false, className, ...props }, ref) => (
    <span {...props} ref={ref} className={cn(isShownOnFocus ? "sr-only focus-within:not-sr-only" : "sr-only", className)} />
  ),
);

VisuallyHidden.displayName = "VisuallyHidden";
