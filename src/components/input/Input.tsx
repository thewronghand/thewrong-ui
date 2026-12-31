import { forwardRef, useState } from "react";
import { CircleX } from "@/components/_shared/icons";

import {
  CONTROL_TEXT_CLASS,
  SLOT_BADGE_TEXT_CLASS,
  SLOT_CHILD_ICON_CLASS,
  SLOT_GAP_CLASS,
  SLOT_ICON_SIZE_CLASS,
} from "@/components/_shared/form-size-tokens";
import { slot } from "@/components/_shared/slot";
import {
  getFieldContainerClasses,
  getFieldHelpClasses,
  getFieldLabelClasses,
  getFieldTrailingIconColor,
  getReadOnlyFieldClass,
  getFieldVariantClasses,
} from "@/components/_shared/field-classes";
import { useFieldControl } from "@/components/_shared/field-context";
import {
  FLOATING_OUTLINE_PADDING_CLASS,
  getFloatingLabelColor,
} from "@/components/_shared/floating-label";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import type { InputProps } from "./types";
import { useInputFormat } from "./use-input-format";
import { getInputClasses } from "./utils";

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
export const Input = forwardRef<HTMLInputElement, InputProps>(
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
    const messages = useMessages();
    const inputSize = typeof size === "string" ? size : "medium";
    const nativeSize = typeof size === "number" ? size : undefined;
    const [isFocused, setIsFocused] = useState(false);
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

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      onBlur?.(e);
    };

    const restRef = (restProps as { ref?: React.Ref<HTMLInputElement> }).ref;

    const filled = displayValue.length > 0;
    const variantClasses = getFieldVariantClasses(
      variant,
      hasError,
      disabled,
      inputSize,
    );
    const inputClasses = getInputClasses(
      variant,
      hasError,
      disabled,
      filled,
      inputSize,
    );
    const trailingIconColor = getFieldTrailingIconColor(
      hasError,
      disabled,
      filled || isFocused,
    );

    const readOnlyClass = getReadOnlyFieldClass(restProps.readOnly, disabled);

    const isBox = variant === "box";
    // 플로팅 라벨(노치)은 box variant 전용 — 다른 variant는 labelMode를 무시하고 labelOption대로 그린다.
    const isFloating = labelMode === "floating" && isBox && Boolean(label);
    const isFloated = isFloating && (isFocused || filled);
    // 쉬는 플로팅 라벨이 placeholder 자리를 대신하므로, 포커스됐고 값이 없을 때만 placeholder를 보인다.
    const inputPlaceholder = isFloating
      ? isFocused && !filled
        ? placeholder
        : undefined
      : placeholder;

    const showLabel =
      !isFloating &&
      (labelOption === "sustain" ||
        (labelOption === "appear" && Boolean(displayValue)));
    const { helpId, controlProps } = useFieldControl({
      id: restProps.id,
      label,
      isLabelVisible: isFloating || showLabel,
      hasHelp: Boolean(help),
      hasError,
      "aria-label": restProps["aria-label"],
      "aria-labelledby": restProps["aria-labelledby"],
      "aria-describedby": restProps["aria-describedby"],
      "aria-invalid": restProps["aria-invalid"],
    });
    const inputId = controlProps.id;

    // size 토큰은 form-size-tokens 단일 출처. 호출부가 inline className으로 h-*/w-*/text-*를
    // 명시하면 cascade에서 자식이 우선이라 자연스럽게 override 가능.
    const slotGap = SLOT_GAP_CLASS[inputSize];
    const slotIconSize = SLOT_CHILD_ICON_CLASS[inputSize];
    const slotBadgeText = SLOT_BADGE_TEXT_CLASS[inputSize];
    const builtinIconSize = SLOT_ICON_SIZE_CLASS[inputSize];

    const prefixElement = (
      <>
        {prefix && (
          <span className={cn("whitespace-nowrap text-sm", trailingIconColor)}>
            {prefix}
          </span>
        )}
      </>
    );
    const fieldSlot = slot("input", { variant, size: inputSize, invalid: hasError, disabled, floating: isFloating });
    const inputControl = (
      <input
        {...(restProps as Omit<typeof restProps, "ref">)}
        {...controlProps}
        size={nativeSize}
        ref={setMergedInputRef(ref, restRef)}
        className={inputClasses}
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
        onFocus={handleFocus}
        onBlur={handleBlur}
        disabled={disabled}
        placeholder={inputPlaceholder}
      />
    );
    const trailingControls = (
      <>
        {suffix && (
          <span className={cn("whitespace-nowrap text-sm", trailingIconColor)}>
            {suffix}
          </span>
        )}
        {trailingIcon && (
          <span
            className={cn("flex shrink-0 items-center", trailingIconColor, slotIconSize)}
          >
            {trailingIcon}
          </span>
        )}
        {clearable && !disabled && !restProps.readOnly && filled && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={messages.clearInput}
            // focus-visible로 키보드 사용자에게만 ring을 보여 마우스 클릭 후 잔상 ring을 피한다.
            className={cn(
              "flex shrink-0 cursor-pointer items-center rounded",
              trailingIconColor,
              "hover:text-fg-default focus:outline-hidden focus-visible:ring-input-clear focus-visible:ring-input-clear-ring",
            )}
          >
            <CircleX
              className={builtinIconSize}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>
        )}
        {badge && (
          <span
            className={cn("flex shrink-0 items-center", slotIconSize, slotBadgeText)}
          >
            {badge}
          </span>
        )}
      </>
    );
    const floatingLabelColor = getFloatingLabelColor({
      disabled,
      hasError,
      floated: isFloated,
      focused: isFocused,
    });

    const inputElement = isFloating ? (
      // 노치 프레임. 프레임이 필드 외관을 갖고 자기 테두리는 투명 — 테두리는 aria-hidden
      // fieldset이 그리고 legend가 떠오른 라벨 폭(prefix 포함)만큼 위 테두리를 끊는다.
      // 포커스 테두리색은 이름 있는 그룹(group/floating)으로만 반응한다(소비자 조상 .group 무관).
      <div
        {...fieldSlot}
        className={cn(
          variantClasses,
          readOnlyClass,
          "group/floating relative flex min-w-0 items-center border-transparent focus-within:border-transparent focus-within:outline-hidden",
          slotGap,
          className,
        )}
        data-floating-label="true"
        data-floated={isFloated ? "true" : "false"}
        data-disabled={disabled ? "true" : undefined}
      >
        <fieldset
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -top-[5px] -right-px -bottom-px -left-px m-0 min-w-0 overflow-hidden rounded-[inherit] border-control bg-transparent transition-colors",
            FLOATING_OUTLINE_PADDING_CLASS[inputSize],
            hasError
              ? cn("border-border-danger", !disabled && "group-focus-within/floating:border-2")
              : cn(
                  "border-border-subtle",
                  !disabled && "group-focus-within/floating:border-border-primary",
                ),
          )}
        >
          <legend
            aria-hidden="true"
            className={cn(
              "invisible float-none -ml-control-pad-mini block h-[11px] w-auto max-w-[0.01px] overflow-hidden whitespace-nowrap p-0 text-control-mini transition-[max-width] duration-control ease-control motion-reduce:transition-none",
              isFloated && "max-w-full",
            )}
          >
            <span
              className={cn(
                "visible inline-flex items-center px-control-pad-mini opacity-0",
                slotGap,
              )}
            >
              {prefix && <span className="text-sm">{prefix}</span>}
              <span className="text-control-mini">{label}</span>
            </span>
          </legend>
        </fieldset>
        {prefixElement}
        {/* 라벨을 입력 칸 안에 두어 쉬는 라벨이 prefix 뒤에서 시작하고 오른쪽 슬롯과 겹치지 않게 한다. */}
        <span className="relative flex min-w-0 flex-1 items-center self-stretch">
          <label
            className={cn(
              "pointer-events-none absolute -left-control-pad-mini z-10 max-w-full truncate px-control-pad-mini font-control-field",
              "transition-[color,top,font-size,transform] duration-control ease-control motion-reduce:transition-none",
              isFloated
                ? "top-0 -translate-y-1/2 text-control-mini"
                : cn("top-1/2 -translate-y-1/2", CONTROL_TEXT_CLASS[inputSize]),
              floatingLabelFilled &&
                isFloated &&
                disabled &&
                "rounded-t-control-mini bg-bg-disabled",
              floatingLabelColor,
            )}
            htmlFor={inputId}
          >
            {label}
          </label>
          {inputControl}
        </span>
        {trailingControls}
      </div>
    ) : (
      <div
        {...fieldSlot}
        className={cn(
          !isBox && "bg-bg-surface text-sm transition-all duration-control ease-out",
          variantClasses,
          !isBox && "py-0 focus-within:outline-hidden",
          !isBox && hasError && "border-border-danger focus-within:border-border-danger focus-within:ring-control focus-within:ring-focus-danger",
          !isBox && disabled && "border-border-subtle bg-bg-disabled",
          readOnlyClass,
          "flex items-center",
          slotGap,
          className,
        )}
      >
        {prefixElement}
        {inputControl}
        {trailingControls}
      </div>
    );

    return (
      <div {...containerProps} ref={containerRef} className={cn(getFieldContainerClasses(), containerProps?.className)}>
        {showLabel && label && (
          <label
            {...slot("input-label")}
            className={getFieldLabelClasses(variant, hasError)}
            htmlFor={inputId}
          >
            {label}
          </label>
        )}
        {inputElement}
        {help && <div {...slot("input-help")} id={helpId} className={getFieldHelpClasses(hasError)}>{help}</div>}
      </div>
    );
  },
);

Input.displayName = "Input";
