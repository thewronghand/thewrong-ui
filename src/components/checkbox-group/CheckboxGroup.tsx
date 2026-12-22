import { Check, Minus } from "@/components/_shared/icons";
import { forwardRef, useEffect, useId, useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { useControllable } from "@/components/_shared/use-controllable";
import { useListMotion } from "@/components/_shared/use-list-motion";
import { cn } from "@/lib/utils";

export interface CheckboxGroupOption {
  value: string;
  label: ReactNode;
  /** 라벨 아래 설명. */
  description?: ReactNode;
  disabled?: boolean;
}

export interface CheckboxGroupProps extends Omit<ComponentPropsWithoutRef<"fieldset">, "defaultValue" | "children" | "onChange"> {
  options: readonly CheckboxGroupOption[];
  /** 고른 값 목록(제어). 순서는 options를 따른다. */
  value?: string[];
  /** @default [] */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** 묶음의 제목. 없으면 `aria-label`을 준다. */
  label?: ReactNode;
  /** 지정하면 맨 위에 모두 고르는 칸을 둔다. 예: "전체 동의". */
  selectAllLabel?: ReactNode;
  /** @default "vertical" */
  orientation?: "vertical" | "horizontal";
  /** 묶음 아래 도움말이나 오류. */
  help?: ReactNode;
  /** @default false */
  hasError?: boolean;
}

interface CheckRowProps {
  checked: boolean;
  isIndeterminate?: boolean;
  disabled?: boolean;
  hasError?: boolean;
  name?: string;
  value?: string;
  label: ReactNode;
  description?: ReactNode;
  onToggle: () => void;
}

function CheckRow({ checked, isIndeterminate = false, disabled, hasError, name, value, label, description, onToggle }: CheckRowProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const descriptionId = useId();
  // indeterminate는 속성이 없어 DOM에만 쓸 수 있다.
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = isIndeterminate;
  }, [isIndeterminate]);
  return (
    <label className={cn("flex items-start gap-2.5 has-disabled:cursor-not-allowed has-disabled:text-fg-disabled", !disabled && "cursor-pointer")}>
      <span className="relative mt-0.5 flex size-4.5 shrink-0">
        <input
          ref={inputRef}
          type="checkbox"
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          aria-describedby={description ? descriptionId : undefined}
          aria-invalid={hasError || undefined}
          onChange={onToggle}
          className="peer absolute inset-0 z-1 m-0 size-full cursor-[inherit] opacity-0"
        />
        <span
          {...slot("checkbox-group-box", { indeterminate: isIndeterminate, invalid: hasError })}
          aria-hidden="true"
          className={cn(
            "flex size-full items-center justify-center rounded-checkbox border-button text-fg-on-primary transition-colors",
            checked || isIndeterminate ? "border-primary-indicator bg-primary" : hasError ? "border-border-danger bg-bg-surface" : "border-border-default bg-bg-surface",
            "peer-focus-visible:ring-button peer-focus-visible:ring-focus-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-bg-surface",
            "peer-disabled:border-border-subtle peer-disabled:bg-bg-disabled peer-disabled:text-fg-disabled",
          )}
        >
          {isIndeterminate ? (
            <Minus className="size-3.5" strokeWidth={3} />
          ) : (
            <Check
              className={cn("size-3.5 transition-[scale,opacity] motion-reduce:transition-none", !checked && "scale-50 opacity-0")}
              strokeWidth={3}
            />
          )}
        </span>
      </span>
      <span className="min-w-0">
        <span className="block">{label}</span>
        {description && <span id={descriptionId} className="block text-xs text-fg-muted">{description}</span>}
      </span>
    </label>
  );
}

/**
 * 여러 개를 고르는 체크박스 묶음. 선택지가 화면에 다 보여야 할 때 쓴다.
 *
 * - 선택지가 많거나 자리가 좁으면 `MultiSelect`, 하나만 고르면 `Radio.Group`을 쓴다.
 * - 비활성 항목은 "모두 고르기"로도 바뀌지 않는다.
 *
 * @example
 * ```tsx
 * <CheckboxGroup label="알림 받을 곳" options={[{ value: "email", label: "이메일" }, { value: "sms", label: "문자" }]}
 *   value={channels} onValueChange={setChannels} selectAllLabel="전체" />
 * ```
 */
export const CheckboxGroup = forwardRef<HTMLFieldSetElement, CheckboxGroupProps>(
  (
    {
      options,
      value,
      defaultValue = [],
      onValueChange,
      label,
      selectAllLabel,
      orientation = "vertical",
      help,
      hasError = false,
      name,
      disabled,
      className,
      "aria-describedby": describedBy,
      ...props
    },
    ref,
  ) => {
    const [selected, setSelected] = useControllable(value, defaultValue, onValueChange);
    const listRef = useRef<HTMLDivElement>(null);
    useListMotion(listRef);
    const helpId = useId();
    const enabled = options.filter((option) => !option.disabled);
    const isAll = enabled.length > 0 && enabled.every((option) => selected.includes(option.value));
    const isSome = enabled.some((option) => selected.includes(option.value));

    // 고른 순서와 상관없이 options 순서로 돌려준다.
    const setChecked = (predicate: (option: CheckboxGroupOption) => boolean) =>
      setSelected(options.filter(predicate).map((option) => option.value));

    return (
      <fieldset
        {...slot("checkbox-group", { orientation })}
        {...props}
        ref={ref}
        disabled={disabled}
        aria-describedby={cn(help ? helpId : undefined, describedBy) || undefined}
        className={cn("m-0 min-w-0 border-0 p-0 text-sm text-fg-default", className)}
      >
        {label && <legend {...slot("checkbox-group-label")} className="mb-2 p-0 text-xs font-medium text-fg-muted">{label}</legend>}
        {selectAllLabel && (
          <div className="mb-2.5 border-b border-border-subtle pb-2.5 font-medium">
            <CheckRow
              checked={isAll}
              isIndeterminate={isSome && !isAll}
              disabled={disabled}
              label={selectAllLabel}
              onToggle={() =>
                setChecked((option) => (option.disabled ? selected.includes(option.value) : !isAll))
              }
            />
          </div>
        )}
        <div ref={listRef} className={cn("flex", orientation === "vertical" ? "flex-col gap-2.5" : "flex-wrap gap-x-5 gap-y-2.5")}>
          {options.map((option) => (
            <CheckRow
              key={option.value}
              checked={selected.includes(option.value)}
              disabled={disabled || option.disabled}
              hasError={hasError}
              name={name}
              value={option.value}
              label={option.label}
              description={option.description}
              onToggle={() =>
                setChecked((candidate) =>
                  candidate.value === option.value ? !selected.includes(option.value) : selected.includes(candidate.value),
                )
              }
            />
          ))}
        </div>
        {help && (
          <div id={helpId} className={cn("mt-2 text-xs", hasError ? "text-fg-danger" : "text-fg-muted")}>{help}</div>
        )}
      </fieldset>
    );
  },
);

CheckboxGroup.displayName = "CheckboxGroup";
