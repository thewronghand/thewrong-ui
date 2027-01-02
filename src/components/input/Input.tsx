import { forwardRef, type ReactNode } from "react";

import {
  getFieldContainerClasses,
  getFieldHelpClasses,
  getFieldLabelClasses,
} from "@/components/_shared/field-classes";
import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

import { InputBox } from "./InputBox";
import { TrailingSlots } from "./InputSlots";
import type { InputProps } from "./types";
import { useInputField } from "./use-input-field";
import { useInputFormat } from "./use-input-format";

interface InputFieldProps extends InputProps {
  /** 상자 안 오른쪽 끝에 붙는 조작부. `DecimalInput`의 위아래 버튼처럼 라이브러리 안에서만 쓴다. */
  controls?: ReactNode;
}

/** `Input`과 `DecimalInput`이 함께 쓰는 필드. */
export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
  (
    {
      variant = "box",
      size = "medium",
      label,
      labelOption = "appear",
      labelMode,
      floatingLabelFilled = false,
      help,
      hasError = false,
      disabled = false,
      prefix,
      suffix,
      trailingIcon,
      clearable = false,
      badge,
      controls,
      placeholder,
      format,
      containerProps,
      containerRef,
      value,
      defaultValue,
      onChange,
      onValueChange,
      onFocus,
      onBlur,
      className = "",
      ...restProps
    },
    ref,
  ) => {
    const inputSize = typeof size === "string" ? size : "medium";
    const nativeSize = typeof size === "number" ? size : undefined;
    const {
      displayValue,
      handleChange,
      handleCompositionStart,
      handleCompositionEnd,
      setMergedInputRef,
      handleClear,
    } = useInputFormat({
      value, defaultValue, format,
      onChange: (e) => {
        // 포맷을 쓰면 원본 값은 onChange가 불리는 동안에만 e.target.value에 있다.
        const nextValue = e.target.value;
        onChange?.(e);
        onValueChange?.(nextValue);
      },
      readOnly: restProps.readOnly,
    });
    const filled = displayValue.length > 0;
    const field = useInputField({
      variant,
      size: inputSize,
      label,
      labelMode,
      labelOption,
      help,
      placeholder,
      hasError,
      disabled,
      filled,
      native: restProps,
    });
    const canClear = clearable && filled && !disabled && !restProps.readOnly;
    const restRef = (restProps as { ref?: React.Ref<HTMLInputElement> }).ref;

    const control = (
      <input
        {...(restProps as Omit<typeof restProps, "ref">)}
        {...field.controlProps}
        size={nativeSize}
        ref={setMergedInputRef(ref, restRef)}
        className={field.inputClasses}
        value={displayValue}
        onChange={handleChange}
        onCompositionStart={(e) => {
          handleCompositionStart(e);
          restProps.onCompositionStart?.(e);
        }}
        onCompositionEnd={(e) => {
          handleCompositionEnd(e);
          restProps.onCompositionEnd?.(e);
        }}
        onFocus={(e) => {
          field.setIsFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          field.setIsFocused(false);
          onBlur?.(e);
        }}
        disabled={disabled}
        placeholder={field.placeholder}
      />
    );

    return (
      <div {...containerProps} ref={containerRef} className={cn(getFieldContainerClasses(), containerProps?.className)}>
        {field.placement === "above" && (
          <label
            {...slot("input-label")}
            className={getFieldLabelClasses(variant, hasError)}
            htmlFor={field.controlProps.id}
          >
            {label}
          </label>
        )}
        <InputBox
          field={field}
          prefix={prefix}
          floatingLabelFilled={floatingLabelFilled}
          className={className}
          control={control}
          trailing={
            <>
              <TrailingSlots
                field={field}
                suffix={suffix}
                trailingIcon={trailingIcon}
                onClear={canClear ? handleClear : undefined}
                badge={badge}
              />
              {controls}
            </>
          }
        />
        {help && <div {...slot("input-help")} id={field.helpId} className={getFieldHelpClasses(hasError)}>{help}</div>}
      </div>
    );
  },
);

InputField.displayName = "InputField";

/**
 * Input 컴포넌트
 *
 * `label`과 `help`는 입력칸의 이름과 설명으로 자동 연결되고, `hasError`는 `aria-invalid`로 전달된다.
 *
 * @example
 * ```tsx
 * <Input label="이름" value={name} onValueChange={setName} placeholder="이름을 입력하세요" />
 * <Input hasError help="에러 메시지" />
 * <Input disabled />
 * <Input label="이름" labelMode="floating" />
 * ```
 */
export const Input = forwardRef<HTMLInputElement, InputProps>((props, ref) => <InputField {...props} ref={ref} />);

Input.displayName = "Input";
