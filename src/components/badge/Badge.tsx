import { forwardRef } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

import type { BadgeProps } from "./types";
import {
  getBadgeBaseClasses,
  getBadgeColorClasses,
  getBadgeSizeClasses,
} from "./utils";

/**
 * 상태·분류를 나타내는 작은 표시. 상태 색은 `color`(success·warning·error·info 등)로 고른다.
 * 누를 수 없는 표시용이다. 누르는 칩이 필요하면 `Button`이나 `UnstyledButton`을 쓴다.
 *
 * @example
 * ```tsx
 * <Badge color="success">지급 완료</Badge>
 * <Badge color="warning" variant="weak" size="small">검토 중</Badge>
 * ```
 */
export const Badge = forwardRef<HTMLSpanElement | HTMLDivElement, BadgeProps>(
  (props, ref) => {
    const {
      size = "medium",
      variant = "fill",
      color = "neutral",
      className = "",
      children,
      ...restProps
    } = props;

    const classes = cn(
      getBadgeBaseClasses(),
      getBadgeColorClasses(color, variant),
      getBadgeSizeClasses(size),
      className,
    );

    const isDiv = "as" in props && props.as === "div";

    if (isDiv) {
      const { as: _as, ...divProps } = restProps as Extract<
        BadgeProps,
        { as: "div" }
      >;
      return (
        <div
          {...slot("badge", { variant, color, size })}
          ref={ref as React.ForwardedRef<HTMLDivElement>}
          className={classes}
          {...divProps}
        >
          {children}
        </div>
      );
    }

    return (
      <span
        {...slot("badge", { variant, color, size })}
        ref={ref as React.ForwardedRef<HTMLSpanElement>}
        className={classes}
        {...(restProps as React.ComponentPropsWithoutRef<"span">)}
      >
        {children}
      </span>
    );
  },
);

Badge.displayName = "Badge";
