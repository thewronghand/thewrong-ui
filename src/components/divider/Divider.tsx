import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

export interface DividerProps extends ComponentPropsWithoutRef<"div"> {
  /** vertical은 부모가 flex일 때 부모 높이를 채운다. @default "horizontal" */
  orientation?: "horizontal" | "vertical";
  /** 선 가운데 글자. horizontal에서만 보인다. 예: "또는". */
  children?: ReactNode;
}

/**
 * 내용을 나누는 선.
 *
 * @example
 * ```tsx
 * <Divider />
 * <Divider>또는</Divider>
 * ```
 */
export const Divider = forwardRef<HTMLDivElement, DividerProps>(
  ({ orientation = "horizontal", children, className, ...props }, ref) => {
    if (orientation === "horizontal" && children != null) {
      return (
        <div {...slot("divider", { orientation })} {...props} ref={ref} className={cn("flex items-center gap-3 text-xs text-fg-subtle", className)}>
          <span aria-hidden="true" className="h-px flex-1 bg-border-subtle" />
          <span>{children}</span>
          <span aria-hidden="true" className="h-px flex-1 bg-border-subtle" />
        </div>
      );
    }
    return (
      <div
        {...slot("divider", { orientation })}
        role="separator"
        aria-orientation={orientation}
        {...props}
        ref={ref}
        className={cn(
          "shrink-0 bg-border-subtle",
          orientation === "horizontal" ? "h-px w-full" : "w-px self-stretch",
          className,
        )}
      />
    );
  },
);

Divider.displayName = "Divider";
