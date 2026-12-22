import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { STATUS_FILL_CLASS, type StatusColor } from "@/components/_shared/status-color";
import { cn } from "@/lib/utils";

export interface StatusDotProps extends Omit<ComponentPropsWithoutRef<"span">, "color"> {
  /** @default "neutral" */
  color?: StatusColor;
  /** @default "small" */
  size?: "mini" | "small" | "medium";
  /** 지금 진행 중임을 물결로 알린다. 움직임 감소 설정에서는 멈춘다. @default false */
  isPulsing?: boolean;
  /** 점 옆 글자. 색만으로는 뜻이 전달되지 않으므로 글자나 `aria-label` 중 하나를 꼭 준다. */
  children?: ReactNode;
}

const SIZE_CLASS = { mini: "size-1.5", small: "size-2", medium: "size-2.5" };

/**
 * 온라인·처리 중·실패 같은 상태를 색 점으로 보인다.
 *
 * @example
 * ```tsx
 * <StatusDot color="success">연결됨</StatusDot>
 * <StatusDot color="error" aria-label="오프라인" />
 * ```
 */
export const StatusDot = forwardRef<HTMLSpanElement, StatusDotProps>(
  ({ color = "neutral", size = "small", isPulsing = false, children, className, ...props }, ref) => (
    <span
      {...slot("status-dot", { color, size })}
      role={children == null && props["aria-label"] ? "img" : undefined}
      {...props}
      ref={ref}
      className={cn("inline-flex items-center gap-1.5 text-sm text-fg-default", className)}
    >
      <span aria-hidden="true" className={cn("relative flex shrink-0", SIZE_CLASS[size])}>
        {isPulsing && (
          <span
            className={cn(
              "absolute inset-0 animate-ping rounded-circle opacity-60 motion-reduce:hidden",
              STATUS_FILL_CLASS[color],
            )}
          />
        )}
        <span {...slot("status-dot-mark", { color })} className={cn("relative size-full rounded-circle", STATUS_FILL_CLASS[color])} />
      </span>
      {children}
    </span>
  ),
);

StatusDot.displayName = "StatusDot";
