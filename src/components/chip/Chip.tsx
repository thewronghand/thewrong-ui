import { X } from "@/components/_shared/icons";
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { STATUS_WEAK_CLASS, type StatusColor } from "@/components/_shared/status-color";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

export type ChipSize = "mini" | "small" | "medium";

const SIZE_CLASS: Record<ChipSize, string> = {
  mini: "h-5 px-1.5 gap-1 text-xs [&_svg]:size-3",
  small: "h-6 px-2 gap-1 text-xs [&_svg]:size-3.5",
  medium: "h-8 px-3 gap-1.5 text-sm [&_svg]:size-4",
};

const FOCUS_CLASS =
  "outline-none focus-visible:ring-button focus-visible:ring-focus-primary";

export interface ChipProps
  extends Omit<ComponentPropsWithoutRef<"span">, "color" | "onSelect"> {
  /** 칩 글자. */
  children: ReactNode;
  /** @default "neutral" */
  color?: StatusColor;
  /** @default "small" */
  size?: ChipSize;
  /** 글자 앞 아이콘이나 작은 이미지. */
  leadingIcon?: ReactNode;
  /** 지정하면 고를 수 있는 필터 칩이 된다(제어). */
  selected?: boolean;
  /** 칩을 누를 때 바뀔 선택 상태를 전달한다. */
  onSelectedChange?: (selected: boolean) => void;
  /** 지정하면 제거 버튼을 보인다. */
  onRemove?: () => void;
  /** 제거 버튼의 이름. children이 글자가 아니면 직접 준다. @default "Remove {글자}" */
  removeLabel?: string;
  /** @default false */
  disabled?: boolean;
}

/**
 * 태그·필터·고른 값을 나타내는 작은 조각.
 *
 * - 읽기만 하는 상태 표시는 `Badge`를 쓴다. 칩은 지우거나 고를 수 있는 것에 쓴다.
 * - 고르기와 제거는 버튼 두 개로 나뉜다. 칩 전체를 눌러 지우게 만들지 않는다.
 * - 긴 글자는 `className="max-w-40"`처럼 폭을 주면 말줄임된다.
 *
 * @example
 * ```tsx
 * <Chip onRemove={() => removeTag("react")}>react</Chip>
 * <Chip selected={isOn} onSelectedChange={setIsOn}>진행 중</Chip>
 * ```
 */
export const Chip = forwardRef<HTMLSpanElement, ChipProps>(
  (
    {
      children,
      color = "neutral",
      size = "small",
      leadingIcon,
      selected,
      onSelectedChange,
      onRemove,
      removeLabel,
      disabled = false,
      className,
      ...props
    },
    ref,
  ) => {
    const messages = useMessages();
    const isSelectable = selected !== undefined || onSelectedChange !== undefined;
    const content = (
      <>
        {leadingIcon && <span aria-hidden="true" className="flex shrink-0">{leadingIcon}</span>}
        <span className="truncate">{children}</span>
      </>
    );
    return (
      <span
        {...slot("chip", { color, size, selectable: isSelectable, selected, disabled })}
        {...props}
        ref={ref}
        className={cn(
          "inline-flex max-w-full items-center rounded-chip border font-medium whitespace-nowrap transition-colors",
          SIZE_CLASS[size],
          isSelectable
            ? selected
              ? STATUS_WEAK_CLASS[color === "neutral" ? "primary" : color]
              : "border-border-default bg-bg-surface text-fg-muted hover:bg-bg-subtle"
            : STATUS_WEAK_CLASS[color],
          disabled && "border-border-subtle bg-bg-disabled text-fg-disabled hover:bg-bg-disabled",
          className,
        )}
      >
        {isSelectable ? (
          <button
            type="button"
            aria-pressed={selected ?? false}
            disabled={disabled}
            onClick={() => onSelectedChange?.(!selected)}
            className={cn(
              "inline-flex h-full min-w-0 cursor-pointer items-center gap-[inherit] rounded-chip disabled:cursor-not-allowed",
              FOCUS_CLASS,
            )}
          >
            {content}
          </button>
        ) : (
          content
        )}
        {onRemove && (
          <button
            {...slot("chip-remove")}
            type="button"
            aria-label={removeLabel ?? (typeof children === "string" ? messages.removeItem(children) : messages.remove)}
            disabled={disabled}
            onClick={onRemove}
            className={cn(
              "-mr-0.5 flex shrink-0 cursor-pointer items-center justify-center rounded-circle p-0.5 opacity-70 hover:opacity-100 disabled:cursor-not-allowed",
              FOCUS_CLASS,
            )}
          >
            <X aria-hidden="true" />
          </button>
        )}
      </span>
    );
  },
);

Chip.displayName = "Chip";
