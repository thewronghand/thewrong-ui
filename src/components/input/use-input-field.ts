import { useState } from "react";

import {
  getFieldTrailingIconColor,
  getFieldVariantClasses,
  getReadOnlyFieldClass,
} from "@/components/_shared/field-classes";
import { useFieldControl } from "@/components/_shared/field-context";
import { isFloatingPlacement, type LabelPlacement, placeLabel } from "@/components/_shared/label-placement";
import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

import type { InputProps, InputSize } from "./types";
import { getInputClasses, getLegacyBoxClasses } from "./utils";

/** 라벨이 placeholder 자리에서 쉬는 동안과, 떠올랐지만 값이 있는 동안은 placeholder를 두지 않는다. */
const showsPlaceholder = (placement: LabelPlacement, filled: boolean): boolean =>
  placement !== "resting" && !(placement === "notch" && filled);

type Defaulted = "variant" | "labelOption" | "hasError" | "disabled";

export interface InputFieldOptions
  extends Required<Pick<InputProps, Defaulted>>,
    Pick<InputProps, "label" | "labelMode" | "help" | "placeholder"> {
  size: InputSize;
  /** 값이 있는지. */
  filled: boolean;
  /** input에 그대로 전달되는 속성 가운데 필드의 모습과 이름을 정하는 것. */
  native: Pick<InputProps, "id" | "readOnly" | "aria-label" | "aria-labelledby" | "aria-describedby" | "aria-invalid">;
}

/** Input의 필드(라벨, 상자, 도움말)가 지금 어떤 모습인지 정한다. */
export function useInputField({
  variant,
  size,
  label,
  labelMode,
  labelOption,
  help,
  placeholder,
  hasError,
  disabled,
  filled,
  native,
}: InputFieldOptions) {
  const [isFocused, setIsFocused] = useState(false);
  const placement = placeLabel({ variant, label, labelMode, labelOption, filled, isEngaged: isFocused });
  const { helpId, controlProps } = useFieldControl({
    id: native.id,
    label,
    isLabelVisible: placement !== "none",
    hasHelp: Boolean(help),
    hasError,
    "aria-label": native["aria-label"],
    "aria-labelledby": native["aria-labelledby"],
    "aria-describedby": native["aria-describedby"],
    "aria-invalid": native["aria-invalid"],
  });

  return {
    variant,
    size,
    label,
    help,
    hasError,
    disabled,
    isFocused,
    setIsFocused,
    placement,
    helpId,
    controlProps,
    placeholder: showsPlaceholder(placement, filled) ? placeholder : undefined,
    /** 필드의 외관을 그리는 상자. */
    box: {
      attributes: slot("input", { variant, size, invalid: hasError, disabled, floating: isFloatingPlacement(placement) }),
      surfaceClass: cn(
        getFieldVariantClasses(variant, hasError, disabled, size),
        variant !== "box" && getLegacyBoxClasses(variant, hasError, disabled),
        getReadOnlyFieldClass(native.readOnly, disabled),
      ),
    },
    inputClasses: getInputClasses(variant, hasError, disabled, filled, size),
    slotColor: getFieldTrailingIconColor(hasError, disabled, filled || isFocused),
  };
}

export type InputFieldState = ReturnType<typeof useInputField>;
