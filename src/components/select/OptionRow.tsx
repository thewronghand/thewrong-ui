import type { useInteractions } from "@floating-ui/react";
import type { AriaAttributes, KeyboardEvent, ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

import type { SelectOption } from "./types";
import type { OptionListState } from "./use-option-list";

type OptionTone = "disabled" | "selected" | "plain";

/** 옵션의 색. 짚은 옵션(`active`)은 배경이 달라진다. */
const TONE_CLASS: Record<OptionTone, { idle: string; active: string }> = {
  disabled: {
    idle: "cursor-not-allowed text-fg-disabled",
    active: "cursor-not-allowed text-fg-disabled bg-bg-subtle",
  },
  selected: {
    idle: "font-medium text-primary-fg bg-primary-subtle/60 hover:bg-primary-subtle/80",
    active: "font-medium text-primary-fg bg-primary-subtle",
  },
  plain: {
    idle: "text-fg-default hover:bg-bg-subtle",
    active: "bg-bg-subtle text-fg-default",
  },
};

export interface OptionRowProps extends Pick<AriaAttributes, "aria-describedby" | "aria-keyshortcuts"> {
  option: SelectOption;
  index: number;
  list: OptionListState;
  isSelected: boolean;
  /** 고른 옵션을 색으로도 나타낸다. 체크박스가 있으면 끈다. */
  tintsSelected: boolean;
  /** 짚었을 때 배경을 칠한다. */
  showsActive: boolean;
  getItemProps: ReturnType<typeof useInteractions>["getItemProps"];
  /** 옵션을 골랐다. 비활성 옵션에서는 부르지 않는다. */
  onPick: (value: string) => void;
  /** 고르기보다 먼저 키를 받는다. 처리했으면 true를 돌려준다. */
  onKeyDownFirst?: (event: KeyboardEvent<HTMLElement>) => boolean;
  /** 라벨 앞에 놓는 것. */
  leading?: ReactNode;
  labelClassName?: string;
  /** 보조 정보 뒤에 놓는 것. */
  children?: ReactNode;
}

const getTone = ({ option, isSelected, tintsSelected }: Pick<OptionRowProps, "option" | "isSelected" | "tintsSelected">): OptionTone => {
  if (option.disabled) return "disabled";
  return isSelected && tintsSelected ? "selected" : "plain";
};

/** 목록의 옵션 한 줄. 누르거나 Enter, Space로 고른다. */
export function OptionRow({
  option,
  index,
  list,
  isSelected,
  tintsSelected,
  showsActive,
  getItemProps,
  onPick,
  onKeyDownFirst,
  leading,
  labelClassName,
  children,
  ...ariaProps
}: OptionRowProps) {
  const isActive = list.activeIndex === index;
  const pick = () => {
    if (!option.disabled) onPick(String(option.value));
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (onKeyDownFirst?.(event) || option.disabled) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    pick();
  };

  return (
    <div
      {...slot("select-option", { active: isActive, selected: isSelected, disabled: option.disabled })}
      id={list.optionId(index)}
      ref={(node) => {
        list.itemsRef.current[index] = node;
      }}
      role="option"
      aria-selected={isSelected}
      aria-disabled={option.disabled || undefined}
      {...ariaProps}
      tabIndex={isActive ? 0 : -1}
      {...getItemProps({ onClick: pick, onKeyDown: handleKeyDown })}
      className={cn(
        "flex cursor-pointer items-start gap-3 px-3 py-2 text-sm transition-colors",
        TONE_CLASS[getTone({ option, isSelected, tintsSelected })][isActive && showsActive ? "active" : "idle"],
      )}
    >
      {leading}
      <div className="min-w-0 flex-1">
        <div className={cn("truncate", labelClassName)}>{option.label}</div>
        {option.description && <div className="mt-0.5 truncate text-xs text-fg-subtle">{option.description}</div>}
      </div>
      {option.trailing && <span className="shrink-0 text-xs text-fg-subtle">{option.trailing}</span>}
      {children}
    </div>
  );
}
