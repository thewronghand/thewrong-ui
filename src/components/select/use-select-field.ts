import { type RefObject, useLayoutEffect, useState } from "react";

import { getFieldTrailingIconColor, getFieldVariantClasses } from "@/components/_shared/field-classes";
import { useFieldControl } from "@/components/_shared/field-context";
import { CONTROL_TEXT_CLASS } from "@/components/_shared/form-size-tokens";
import { isFloatingPlacement, placeLabel } from "@/components/_shared/label-placement";
import { slot } from "@/components/_shared/slot";

import type { SelectCommonProps } from "./types";
import { FLOATING_TRIGGER_CLASS } from "./utils";

/**
 * 쉬는 플로팅 라벨의 폭 상한을 정하려고 트리거 텍스트 영역(버튼 안 span·검색 input)의 폭을 잰다.
 * suffix·trailingIcon·badge·clearable 슬롯이 차지하는 폭이 가변이라 고정 calc로는 겹침을 막을 수 없다.
 * 측정 전(SSR·첫 페인트)은 null — 프레임의 기본 상한 클래스가 쓰인다.
 */
function useFloatingLabelRestWidth(enabled: boolean, textAreaRef: RefObject<HTMLElement | null>): number | null {
  const [width, setWidth] = useState<number | null>(null);
  useLayoutEffect(() => {
    const node = textAreaRef.current;
    if (!enabled || !node) return;
    const measure = () => setWidth(node.getBoundingClientRect().width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, textAreaRef]);
  return width;
}

/** 트리거 글자색. 비활성 > 오류 > 값 있음 > placeholder 순. */
const getTriggerTextColor = ({ disabled, hasError, filled }: { disabled: boolean; hasError: boolean; filled: boolean }): string => {
  if (disabled) return "text-fg-disabled";
  if (hasError) return "text-fg-danger";
  return filled ? "text-fg-default" : "text-fg-subtle";
};

type Defaulted = "variant" | "size" | "labelOption" | "hasError" | "disabled";

export interface SelectFieldOptions
  extends Required<Pick<SelectCommonProps, Defaulted>>,
    Pick<SelectCommonProps, "label" | "labelMode" | "help" | "aria-label" | "aria-labelledby" | "aria-describedby"> {
  id?: string;
  /** 필드 상자에 붙일 클래스. */
  className?: string;
  multiple: boolean;
  /** 고른 값이 있는지. */
  filled: boolean;
  isOpen: boolean;
  /** 고른 값을 보여 주는 요소. 쉬는 라벨이 쓸 폭을 여기서 잰다. */
  textRef: RefObject<HTMLElement | null>;
}

/** Select와 MultiSelect의 필드(라벨, 상자, 도움말)가 지금 어떤 모습인지 정한다. 두 컴포넌트의 모양이 여기서 갈리지 않는다. */
export function useSelectField({
  variant,
  size,
  label,
  labelMode,
  labelOption,
  help,
  hasError,
  disabled,
  id,
  className,
  multiple,
  filled,
  isOpen,
  textRef,
  ...ariaProps
}: SelectFieldOptions) {
  // 라벨이 떠오를지 정하는 데 쓴다. 트리거(버튼·검색 input) 자체의 포커스다.
  const [isTriggerFocused, setIsTriggerFocused] = useState(false);
  const isEngaged = isTriggerFocused || isOpen;
  const placement = placeLabel({ variant, label, labelMode, labelOption, filled, isEngaged });
  const isFloating = isFloatingPlacement(placement);
  const restingLabelMaxWidth = useFloatingLabelRestWidth(isFloating, textRef);
  const { helpId, controlProps } = useFieldControl({
    ...ariaProps,
    id,
    label,
    isLabelVisible: placement !== "none",
    hasHelp: Boolean(help),
    hasError,
  });

  const box = {
    attributes: slot("select", { variant, size, multiple, open: isOpen, invalid: hasError, disabled, floating: isFloating }),
    surfaceClass: getFieldVariantClasses(variant, hasError, disabled, size),
    className,
  };

  return {
    variant,
    size,
    label,
    help,
    hasError,
    disabled,
    filled,
    isEngaged,
    placement,
    restingLabelMaxWidth,
    helpId,
    controlProps,
    /** 필드의 외관을 그리는 상자. 플로팅이면 노치 프레임이, 아니면 트리거가 이것을 입는다. */
    box,
    /** 트리거가 입을 것. 플로팅이면 외관은 프레임이 입고 트리거는 그 안을 채운다. */
    trigger: isFloating
      ? { attributes: {}, surfaceClass: FLOATING_TRIGGER_CLASS[size], className: undefined }
      : box,
    fontSize: CONTROL_TEXT_CLASS[size],
    textColor: getTriggerTextColor({ disabled, hasError, filled }),
    iconColor: getFieldTrailingIconColor(hasError, disabled, filled || isOpen),
    focusHandlers: { onFocus: () => setIsTriggerFocused(true), onBlur: () => setIsTriggerFocused(false) },
  };
}

export type SelectFieldState = ReturnType<typeof useSelectField>;
