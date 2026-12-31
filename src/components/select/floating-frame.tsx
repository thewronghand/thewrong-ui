import type { ReactNode } from "react";

import {
  FLOATING_OUTLINE_PADDING_CLASS,
  getFloatingLabelColor,
} from "@/components/_shared/floating-label";
import { cn } from "@/lib/utils";

import { isFloatingPlacement } from "./label-placement";
import type { SelectFieldState } from "./use-select-field";
import { FLOATING_LABEL_LEFT_CLASS } from "./utils";

/**
 * floating label 노치 프레임. Select·MultiSelect가 같은 계약을 쓴다.
 *
 * - 프레임이 필드 외관(`field.box`: 높이·배경)을 갖고, 자기 테두리는 투명으로 둔다. 좌우 패딩은 트리거로 옮긴다
 *   (필드 가장자리 패딩 영역을 눌러도 트리거가 받도록). 테두리는
 *   `aria-hidden` fieldset이 그리고, 그 legend가 떠오른 라벨 폭만큼 위 테두리를 끊어 노치를 만든다.
 *   배경 띠로 테두리를 가리지 않으므로 필드 바깥 배경색과 무관하다.
 * - 포커스 테두리색은 이름 있는 그룹(`group/floating`)으로만 반응한다 — 소비자 조상의 이름 없는 `.group`에 영향받지 않는다.
 *   떠오름 여부는 `placeLabel`이 JS 상태(값·포커스·열림)로 정한다.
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
  const { placement, label, size, disabled, hasError, fontSize, box, restingLabelMaxWidth } = field;
  if (!isFloatingPlacement(placement)) return children;
  const floated = placement === "notch";

  const outlineColorClass = hasError
    ? cn("border-border-danger", !disabled && "group-focus-within/floating:border-2")
    : cn(
        "border-border-subtle",
        !disabled && "group-focus-within/floating:border-border-primary",
      );

  return (
    <div
      {...box.attributes}
      className={cn(
        box.surfaceClass,
        // 좌우 패딩은 트리거가 갖는다(px-0) — 필드 가장자리까지 눌러도 열리게. 라벨·노치는 절대 위치라 영향 없다.
        "group/floating relative flex min-w-0 items-center border-transparent px-0 focus-within:border-transparent focus-within:outline-none",
        box.className,
      )}
      data-floating-label="true"
      data-floated={floated ? "true" : "false"}
      data-disabled={disabled ? "true" : undefined}
    >
      <fieldset
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -top-[5px] -right-px -bottom-px -left-px m-0 min-w-0 overflow-hidden rounded-[inherit] border-control bg-transparent transition-colors",
          FLOATING_OUTLINE_PADDING_CLASS[size],
          outlineColorClass,
        )}
      >
        <legend
          aria-hidden="true"
          className={cn(
            "invisible float-none -ml-control-pad-mini block h-[11px] w-auto max-w-[0.01px] overflow-hidden whitespace-nowrap p-0 text-control-mini transition-[max-width] duration-control ease-control motion-reduce:transition-none",
            floated && "max-w-full",
          )}
        >
          <span className="visible inline-block px-control-pad-mini opacity-0">
            {label}
          </span>
        </legend>
      </fieldset>
      <label
        className={cn(
          "pointer-events-none absolute z-10 max-w-[calc(100%-1rem)] truncate px-control-pad-mini font-control-field",
          FLOATING_LABEL_LEFT_CLASS[size],
          "transition-[color,top,font-size,transform] duration-control ease-control motion-reduce:transition-none",
          floated
            ? "top-0 -translate-y-1/2 text-control-mini"
            : cn("top-1/2 -translate-y-1/2", fontSize),
          filledLabel &&
            floated &&
            disabled &&
            "rounded-t-control-mini bg-bg-disabled",
          getFloatingLabelColor({ disabled, hasError, floated, focused: field.isEngaged }),
        )}
        // 쉬는 동안은 트리거 텍스트 영역 폭 + 좌우 여백(px-control-pad-mini ×2)까지만 — 슬롯과 겹치지 않게.
        // 여백은 라벨 패딩과 같은 변수로 더한다 — 소비자가 --spacing-control-pad-mini를 바꿔도 상한이 함께 맞는다.
        style={
          !floated && restingLabelMaxWidth !== null
            ? {
                maxWidth: `calc(${restingLabelMaxWidth}px + 2 * var(--spacing-control-pad-mini))`,
              }
            : undefined
        }
        htmlFor={field.controlProps.id}
      >
        {label}
      </label>
      {children}
    </div>
  );
}
