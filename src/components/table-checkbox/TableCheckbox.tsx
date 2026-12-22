import { forwardRef, useEffect, useRef } from "react";
import { Check, Minus } from "@/components/_shared/icons";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

interface Props {
  /** 선택 여부. */
  checked: boolean;
  /** 일부만 선택된 상태(전체선택 헤더용). true이면 가로선 아이콘 표시. */
  indeterminate?: boolean;
  /** 누를 수 없게 한다. */
  disabled?: boolean;
  /** 누르면 새 선택 여부로 호출한다. */
  onCheckedChange?: (checked: boolean) => void;
  /** @deprecated `onCheckedChange`를 쓴다. 인자는 같다. */
  onChange?: (checked: boolean) => void;
  /** 드래그 선택 등 부모가 클릭을 가로챌 때 hit-test를 비활성화한다. */
  pointerEventsNone?: boolean;
  /** 접근성 이름(예: "전체 선택"). */
  ariaLabel?: string;
  /** 포커스 띠가 놓이는 배경에 맞는 ring-offset 색 클래스. */
  focusOffsetClassName?: string;
}

/**
 * 테이블 전용 체크박스. 시각용 box를 label로 감싸 클릭/접근성을 확보하고, 드래그 선택 모드에선
 * pointerEventsNone로 부모가 마우스를 가로챌 수 있게 한다.
 * 표면이 기본 배경과 다르면 focusOffsetClassName으로 띠 색을 지정한다.
 */
export const TableCheckbox = forwardRef<HTMLInputElement, Props>(
  function TableCheckbox(
    {
      checked,
      indeterminate = false,
      disabled = false,
      onCheckedChange,
      onChange,
      pointerEventsNone = false,
      ariaLabel,
      focusOffsetClassName,
    },
    ref,
  ) {
    const innerRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
      const el = innerRef.current;
      if (el) el.indeterminate = indeterminate && !checked;
    }, [indeterminate, checked]);

    const showIndeterminate = indeterminate && !checked;
    const isOn = checked || showIndeterminate;

    return (
      <label
        className={cn(
          "relative isolate inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center",
          "cursor-pointer has-[:disabled]:cursor-not-allowed",
          pointerEventsNone && "pointer-events-none",
        )}
        style={{ flex: "0 0 18px" }}
        aria-label={ariaLabel}
      >
        <input
          ref={(el) => {
            innerRef.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
          type="checkbox"
          className="peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          checked={checked}
          disabled={disabled}
          onChange={(e) => {
            onCheckedChange?.(e.target.checked);
            onChange?.(e.target.checked);
          }}
        />
        <span
          {...slot("table-checkbox", { indeterminate: showIndeterminate })}
          className={cn(
            "flex h-full w-full items-center justify-center rounded-checkbox border-[1.5px] transition-colors ring-offset-bg-surface peer-focus-visible:ring-2 peer-focus-visible:ring-focus-primary peer-focus-visible:ring-offset-2",
            focusOffsetClassName,
            isOn ? "border-primary-indicator bg-primary" : "border-border-default bg-bg-surface",
            "peer-disabled:opacity-40",
          )}
        >
          {showIndeterminate ? (
            <Minus className="h-3 w-3 text-fg-on-primary" strokeWidth={3} />
          ) : checked ? (
            <Check className="h-3 w-3 text-fg-on-primary" strokeWidth={3} />
          ) : null}
        </span>
      </label>
    );
  },
);
