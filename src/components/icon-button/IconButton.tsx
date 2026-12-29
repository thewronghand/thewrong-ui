import { Loader2 } from "@/components/_shared/icons";
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { markPressPoint } from "@/components/_shared/press-point";
import { slot } from "@/components/_shared/slot";
import type { ButtonAppearance, ButtonSize } from "@/components/button";
import {
  getButtonBaseClasses,
  getButtonColorClasses,
  getButtonFocusRing,
} from "@/components/button/utils";
import { cn } from "@/lib/utils";
import type { CustomVariant } from "@/theme";

const SIZE_CLASS: Record<ButtonSize, string> = {
  mini: "h-control-mini w-control-mini rounded-control-mini [&_svg]:size-button-icon-mini",
  small: "h-control-small w-control-small rounded-control-small [&_svg]:size-button-icon-small",
  medium: "h-control-medium w-control-medium rounded-control-medium [&_svg]:size-button-icon-medium",
  large: "h-control-large w-control-large rounded-control-large [&_svg]:size-button-icon-large",
};

export interface IconButtonProps
  extends Omit<ComponentPropsWithoutRef<"button">, "color" | "children"> {
  /** 버튼 이름. 보이는 글자가 없으므로 필수다. "삭제"처럼 하는 일을 적는다. */
  "aria-label": string;
  /** 아이콘 하나. svg 크기는 `size`가 정한다. */
  children: ReactNode;
  /** @default "secondary" */
  variant?: "primary" | "secondary" | "tertiary" | "danger" | CustomVariant<"icon-button">;
  /** @default "transparent" */
  appearance?: Exclude<ButtonAppearance, "link">;
  /** 같은 size의 Button·Input과 높이가 같다. @default "medium" */
  size?: ButtonSize;
  /** @default "square" */
  shape?: "square" | "circle";
  /** 진행 중 표시. 포커스를 잃지 않도록 disabled 대신 aria-disabled로 클릭만 막는다. @default false */
  loading?: boolean;
}

/**
 * 아이콘만 있는 정사각형 버튼. 표 행의 동작, 닫기, 더보기처럼 자리가 좁은 곳에 쓴다.
 *
 * - 이름(`aria-label`)이 필수다. 눈으로도 뜻을 알려야 하면 `Tooltip`으로 감싼다.
 * - 켜고 끄는 상태가 있으면 `ToggleButton`, 글자가 함께 있으면 `Button`의 `leadingIcon`을 쓴다.
 * - `type`의 기본값은 `button`이라 폼 안에서도 제출하지 않는다.
 *
 * @example
 * ```tsx
 * <IconButton aria-label="삭제" variant="danger" onClick={remove}><Trash2 /></IconButton>
 * ```
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      variant = "secondary",
      appearance = "transparent",
      size = "medium",
      shape = "square",
      loading = false,
      type = "button",
      className,
      onClick,
      children,
      ...props
    },
    ref,
  ) => (
    <button
      {...slot("icon-button", { variant, appearance, size, shape, loading })}
      {...props}
      ref={ref}
      type={type}
      aria-disabled={loading || props["aria-disabled"]}
      aria-busy={loading || undefined}
      onPointerDown={(event) => {
        markPressPoint(event);
        props.onPointerDown?.(event);
      }}
      onClick={(event) => {
        if (loading) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      className={cn(
        "inline-flex shrink-0 cursor-pointer",
        getButtonBaseClasses(appearance, variant),
        getButtonColorClasses(variant, appearance),
        getButtonFocusRing(variant, appearance),
        SIZE_CLASS[size],
        shape === "circle" && "rounded-circle",
        loading && "cursor-wait opacity-70",
        className,
      )}
    >
      {loading ? <Loader2 aria-hidden className="animate-button-spinner" /> : children}
    </button>
  ),
);

IconButton.displayName = "IconButton";
