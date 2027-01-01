import type { ReactNode } from "react";

import {
  getFieldContainerClasses,
  getFieldHelpClasses,
  getFieldLabelClasses,
} from "@/components/_shared/field-classes";
import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

import { SelectFloatingFrame } from "./floating-frame";
import type { SelectCommonProps } from "./types";
import type { SelectFieldState } from "./use-select-field";

interface SelectFieldProps extends Pick<SelectCommonProps, "containerProps" | "containerRef"> {
  field: SelectFieldState;
  floatingLabelFilled: boolean;
  /** form으로 보낼 값. name이 없으면 보내지 않는다. */
  name?: string;
  formValue: string;
  trigger: ReactNode;
  panel: ReactNode;
}

/** Select와 MultiSelect의 바깥 틀. 라벨, 트리거, form 값, 패널, 도움말을 놓는다. */
export function SelectField({
  field,
  floatingLabelFilled,
  containerProps,
  containerRef,
  name,
  formValue,
  trigger,
  panel,
}: SelectFieldProps) {
  const { placement, variant, hasError, label, help } = field;
  return (
    <div
      {...containerProps}
      ref={containerRef}
      className={cn(getFieldContainerClasses(), "min-w-0", containerProps?.className)}
    >
      {placement === "above" && (
        <label
          {...slot("select-label")}
          className={getFieldLabelClasses(variant, hasError)}
          htmlFor={field.controlProps.id}
        >
          {label}
        </label>
      )}
      <SelectFloatingFrame field={field} filledLabel={floatingLabelFilled}>
        {trigger}
      </SelectFloatingFrame>
      {name && <input type="hidden" name={name} value={formValue} />}
      {panel}
      {help && (
        <div {...slot("select-help")} id={field.helpId} className={getFieldHelpClasses(hasError)}>
          {help}
        </div>
      )}
    </div>
  );
}
