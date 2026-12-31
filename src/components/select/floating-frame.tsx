import type { ReactNode } from "react";

import { FloatingFrame, FloatingLabel } from "@/components/_shared/floating-frame";
import { isFloatingPlacement } from "@/components/_shared/label-placement";
import { cn } from "@/lib/utils";

import type { SelectFieldState } from "./use-select-field";
import { FLOATING_LABEL_LEFT_CLASS } from "./utils";

/**
 * Select·MultiSelect의 노치 프레임. 프레임이 필드 외관(`field.box`)을 입고, 트리거는 그 안을 채운다.
 *
 * - 쉬는 라벨 폭: `restingLabelMaxWidth`(트리거 텍스트 영역 실측 폭)가 있으면 그 폭 + 라벨 좌우 여백
 *   (`2 * var(--spacing-control-pad-mini)`, 라벨 패딩과 같은 변수)까지만 쓴다. 측정 전과 떠오른 상태는 `max-w-[calc(100%-1rem)]`.
 * - 플로팅이 아니면 children을 그대로 돌려준다(DOM 불변).
 */
export function SelectFloatingFrame({
  field,
  filledLabel,
  children,
}: {
  field: SelectFieldState;
  filledLabel: boolean;
  children: ReactNode;
}) {
  const { placement, label, size, disabled, hasError, box, restingLabelMaxWidth } = field;
  if (!isFloatingPlacement(placement)) return children;
  const state = { placement, size, disabled, hasError };

  return (
    <FloatingFrame
      {...state}
      attributes={box.attributes}
      surfaceClass={box.surfaceClass}
      // 좌우 패딩은 트리거가 갖는다(px-0). 필드 가장자리까지 눌러도 열리게 하려는 것이고, 라벨·노치는 절대 위치라 영향이 없다.
      className={cn("px-0 focus-within:outline-none", box.className)}
      notch={label}
      notchClass="inline-block"
    >
      <FloatingLabel
        {...state}
        isEngaged={field.isEngaged}
        filledLabel={filledLabel}
        className={cn("max-w-[calc(100%-1rem)]", FLOATING_LABEL_LEFT_CLASS[size])}
        // 쉬는 동안은 트리거 텍스트 영역 폭 + 좌우 여백(px-control-pad-mini ×2)까지만 써서 슬롯과 겹치지 않게 한다.
        // 여백은 라벨 패딩과 같은 변수로 더한다. 소비자가 --spacing-control-pad-mini를 바꿔도 상한이 함께 맞는다.
        style={
          placement === "resting" && restingLabelMaxWidth !== null
            ? { maxWidth: `calc(${restingLabelMaxWidth}px + 2 * var(--spacing-control-pad-mini))` }
            : undefined
        }
        htmlFor={field.controlProps.id}
      >
        {label}
      </FloatingLabel>
      {children}
    </FloatingFrame>
  );
}
