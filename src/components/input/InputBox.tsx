import type { ReactNode } from "react";

import { FloatingFrame, FloatingLabel } from "@/components/_shared/floating-frame";
import { SLOT_GAP_CLASS } from "@/components/_shared/form-size-tokens";
import { isFloatingPlacement } from "@/components/_shared/label-placement";
import { cn } from "@/lib/utils";

import { SlotText } from "./InputSlots";
import type { InputFieldState } from "./use-input-field";

interface InputBoxProps {
  field: InputFieldState;
  prefix: string | undefined;
  floatingLabelFilled: boolean;
  /** 상자에 붙일 호출부의 클래스. */
  className: string;
  control: ReactNode;
  trailing: ReactNode;
}

/** 필드의 외관을 그리는 상자. 라벨이 플로팅이면 노치 프레임이 상자를 대신한다. */
export function InputBox({ field, prefix, floatingLabelFilled, className, control, trailing }: InputBoxProps) {
  const { placement, label, size, hasError, disabled, box } = field;
  const gap = SLOT_GAP_CLASS[size];

  if (!isFloatingPlacement(placement))
    return (
      <div {...box.attributes} className={cn(box.surfaceClass, "flex items-center", gap, className)}>
        <SlotText field={field}>{prefix}</SlotText>
        {control}
        {trailing}
      </div>
    );

  const state = { placement, size, hasError, disabled };
  return (
    <FloatingFrame
      {...state}
      attributes={box.attributes}
      surfaceClass={box.surfaceClass}
      className={cn(gap, className)}
      notchClass={cn("inline-flex items-center", gap)}
      notch={
        <>
          {prefix && <span className="text-sm">{prefix}</span>}
          <span className="text-control-mini">{label}</span>
        </>
      }
    >
      <SlotText field={field}>{prefix}</SlotText>
      {/* 라벨을 입력 칸 안에 두어 쉬는 라벨이 prefix 뒤에서 시작하고 오른쪽 슬롯과 겹치지 않게 한다. */}
      <span className="relative flex min-w-0 flex-1 items-center self-stretch">
        <FloatingLabel
          {...state}
          isEngaged={field.isFocused}
          filledLabel={floatingLabelFilled}
          className="-left-control-pad-mini max-w-full"
          htmlFor={field.controlProps.id}
        >
          {label}
        </FloatingLabel>
        {control}
      </span>
      {trailing}
    </FloatingFrame>
  );
}
