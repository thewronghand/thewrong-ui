/**
 * 플로팅 라벨(labelMode="floating")의 노치 프레임과 라벨. Input·Select·MultiSelect가 같은 계약을 쓴다.
 */
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { CONTROL_TEXT_CLASS, type FormFieldSize } from "./form-size-tokens";
import type { FloatingPlacement } from "./label-placement";
import type { slot } from "./slot";

interface FloatingState {
  placement: FloatingPlacement;
  size: FormFieldSize;
  hasError: boolean;
  disabled: boolean;
}

/** 노치 테두리(fieldset)의 좌우 패딩. legend(노치 틈)가 라벨 상자와 같은 x에서 시작하게 한다. */
const OUTLINE_PADDING_CLASS: Record<FormFieldSize, string> = {
  mini: "px-control-pad-mini",
  small: "px-control-pad-small",
  medium: "px-control-pad-medium",
  large: "px-control-pad-large",
};

const getOutlineColorClass = (hasError: boolean, disabled: boolean): string =>
  hasError
    ? cn("border-border-danger", !disabled && "group-focus-within/floating:border-2")
    : cn("border-border-subtle", !disabled && "group-focus-within/floating:border-border-primary");

interface FloatingFrameProps extends FloatingState {
  /** 필드의 이름표. 외관을 그리는 프레임이 갖는다. */
  attributes: ReturnType<typeof slot>;
  /** 필드의 외관(높이·배경). 테두리는 노치가 그리므로 프레임이 투명하게 덮는다. */
  surfaceClass: string;
  className?: string;
  /** 떠오른 라벨과 폭이 같은 내용. 보이지 않고 위 테두리를 끊는 폭만 정한다. */
  notch: ReactNode;
  notchClass: string;
  children: ReactNode;
}

/**
 * 노치 프레임. `aria-hidden` fieldset이 테두리를 그리고, 그 legend가 떠오른 라벨 폭만큼 위 테두리를 끊는다.
 *
 * - 배경 띠로 테두리를 가리지 않으므로 필드 바깥 배경색과 무관하다.
 * - 포커스 테두리색은 이름 있는 그룹(`group/floating`)으로만 반응한다. 소비자 조상의 이름 없는 `.group`에 영향받지 않는다.
 */
export function FloatingFrame({ placement, size, hasError, disabled, attributes, surfaceClass, className, notch, notchClass, children }: FloatingFrameProps) {
  const floated = placement === "notch";
  return (
    <div
      {...attributes}
      className={cn(
        surfaceClass,
        "group/floating relative flex min-w-0 items-center border-transparent focus-within:border-transparent",
        className,
      )}
      data-floating-label="true"
      data-floated={floated ? "true" : "false"}
      data-disabled={disabled ? "true" : undefined}
    >
      <fieldset
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -top-[5px] -right-px -bottom-px -left-px m-0 min-w-0 overflow-hidden rounded-[inherit] border-control bg-transparent transition-colors",
          OUTLINE_PADDING_CLASS[size],
          getOutlineColorClass(hasError, disabled),
        )}
      >
        <legend
          aria-hidden="true"
          className={cn(
            "invisible float-none -ml-control-pad-mini block h-[11px] w-auto max-w-[0.01px] overflow-hidden whitespace-nowrap p-0 text-control-mini transition-[max-width] duration-control ease-control motion-reduce:transition-none",
            floated && "max-w-full",
          )}
        >
          <span className={cn("visible px-control-pad-mini opacity-0", notchClass)}>{notch}</span>
        </legend>
      </fieldset>
      {children}
    </div>
  );
}

/**
 * 플로팅 라벨 글자색. 비활성 > 오류 > 포커스(primary) > 떠오름(muted) > 쉼(placeholder색) 순.
 */
const getFloatingLabelColor = ({
  disabled,
  hasError,
  floated,
  focused,
}: {
  disabled: boolean;
  hasError: boolean;
  floated: boolean;
  focused: boolean;
}): string => {
  if (disabled) return "text-fg-disabled";
  if (hasError) return floated ? "text-fg-danger" : "text-fg-danger-placeholder";
  if (focused) return "text-primary-fg";
  return floated ? "text-fg-muted" : "text-fg-subtle";
};

interface FloatingLabelProps extends FloatingState {
  /** 쓰는 중인지. 글자색을 정한다. */
  isEngaged: boolean;
  /** 떠올랐고 비활성이면 라벨 뒤를 필드색으로 채운다. */
  filledLabel: boolean;
  /** 가로 자리와 폭의 상한. 라벨을 어디에 넣었는지에 따라 다르다. */
  className: string;
  style?: React.CSSProperties;
  htmlFor: string;
  children: ReactNode;
}

/** 필드 안에서 쉬다가 노치로 떠오르는 라벨. */
export function FloatingLabel({ placement, size, hasError, disabled, isEngaged, filledLabel, className, style, htmlFor, children }: FloatingLabelProps) {
  const floated = placement === "notch";
  return (
    <label
      className={cn(
        "pointer-events-none absolute z-10 truncate px-control-pad-mini font-control-field",
        "transition-[color,top,font-size,transform] duration-control ease-control motion-reduce:transition-none",
        floated ? "top-0 -translate-y-1/2 text-control-mini" : cn("top-1/2 -translate-y-1/2", CONTROL_TEXT_CLASS[size]),
        filledLabel && floated && disabled && "rounded-t-control-mini bg-bg-disabled",
        getFloatingLabelColor({ disabled, hasError, floated, focused: isEngaged }),
        className,
      )}
      style={style}
      htmlFor={htmlFor}
    >
      {children}
    </label>
  );
}
