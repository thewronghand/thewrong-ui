import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { useControllable } from "@/components/_shared/use-controllable";
import type { ButtonSize } from "@/components/button";
import { cn } from "@/lib/utils";

const SIZE_CLASS: Record<ButtonSize, string> = {
  mini: "h-control-mini min-w-control-mini px-1.5 gap-button-mini rounded-control-mini text-control-mini [&_svg]:size-button-icon-mini",
  small: "h-control-small min-w-control-small px-2 gap-button-small rounded-control-small text-control-small [&_svg]:size-button-icon-small",
  medium: "h-control-medium min-w-control-medium px-2.5 gap-button-medium rounded-control-medium text-control-medium [&_svg]:size-button-icon-medium",
  large: "h-control-large min-w-control-large px-3 gap-button-large rounded-control-large text-control-large [&_svg]:size-button-icon-large",
};

export interface ToggleButtonProps
  extends Omit<ComponentPropsWithoutRef<"button">, "aria-pressed"> {
  /** 눌림 상태(제어). */
  pressed?: boolean;
  /** 처음 눌림 상태(비제어). @default false */
  defaultPressed?: boolean;
  /** 누를 때마다 바뀔 상태를 전달한다. */
  onPressedChange?: (pressed: boolean) => void;
  /** @default "medium" */
  size?: ButtonSize;
  /** 아이콘만 넣으면 `aria-label`을 함께 준다. */
  children: ReactNode;
}

/**
 * 누른 상태가 남는 버튼. 굵게·즐겨찾기·음소거처럼 켜고 끄는 동작에 쓴다.
 *
 * - 이름은 상태와 무관하게 고정한다("음소거"). 상태는 `aria-pressed`가 전달하므로 "음소거 해제"로 바꾸면 뜻이 뒤집힌다.
 * - 여러 개 중 하나만 고르면 `SegmentedControl`, 설정값을 켜고 끄면 `Switch`를 쓴다.
 * - 여러 개를 나란히 붙이려면 `ButtonGroup`으로 감싼다.
 *
 * @example
 * ```tsx
 * <ToggleButton aria-label="굵게" pressed={isBold} onPressedChange={setIsBold}><Bold /></ToggleButton>
 * ```
 */
export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(
  (
    {
      pressed,
      defaultPressed = false,
      onPressedChange,
      size = "medium",
      type = "button",
      className,
      onClick,
      ...props
    },
    ref,
  ) => {
    const [isPressed, setIsPressed] = useControllable(pressed, defaultPressed, onPressedChange);
    return (
      <button
        {...slot("toggle-button", { size, pressed: isPressed })}
        {...props}
        ref={ref}
        type={type}
        aria-pressed={isPressed}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) setIsPressed(!isPressed);
        }}
        className={cn(
          "inline-flex shrink-0 cursor-pointer items-center justify-center border-button bg-bg-surface font-control-action text-fg-muted transition-colors duration-button ease-button",
          "border-border-default outline-none hover:bg-bg-subtle focus-visible:ring-button focus-visible:ring-inset focus-visible:ring-focus-primary",
          "aria-pressed:border-primary-border aria-pressed:bg-primary-subtle aria-pressed:text-primary-fg",
          "disabled:cursor-not-allowed disabled:border-border-subtle disabled:bg-transparent disabled:text-fg-disabled",
          "disabled:aria-pressed:border-border-default disabled:aria-pressed:bg-bg-disabled disabled:aria-pressed:text-fg-disabled",
          SIZE_CLASS[size],
          className,
        )}
      />
    );
  },
);

ToggleButton.displayName = "ToggleButton";
