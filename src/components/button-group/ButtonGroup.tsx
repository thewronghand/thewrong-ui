import { forwardRef, type ComponentPropsWithoutRef } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

export interface ButtonGroupProps extends ComponentPropsWithoutRef<"div"> {
  /** @default "horizontal" */
  orientation?: "horizontal" | "vertical";
  /** 버튼을 이어 붙인다. false면 간격을 두고 늘어놓는다. @default true */
  isAttached?: boolean;
}

/**
 * 관련된 버튼을 한 덩어리로 묶는다. `aria-label`로 묶음의 이름을 준다.
 *
 * - 이어 붙인 모양은 테두리가 칸을 나누므로 `appearance="outlined"` 버튼이나 `ToggleButton`에 쓴다.
 *   채움·투명 버튼은 경계가 보이지 않으니 `isAttached={false}`로 둔다.
 * - 버튼을 직접 자식으로 넣는다. `Tooltip`처럼 감싸는 요소가 끼면 모서리가 이어지지 않는다.
 * - 하나만 고르는 선택지는 `SegmentedControl`을 쓴다.
 *
 * @example
 * ```tsx
 * <ButtonGroup aria-label="글자 모양">
 *   <ToggleButton aria-label="굵게"><Bold /></ToggleButton>
 *   <ToggleButton aria-label="기울임"><Italic /></ToggleButton>
 * </ButtonGroup>
 * ```
 */
export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(
  ({ orientation = "horizontal", isAttached = true, className, ...props }, ref) => (
    <div
      {...slot("button-group", { orientation, attached: isAttached })}
      role="group"
      {...props}
      ref={ref}
      className={cn(
        "inline-flex",
        orientation === "vertical" && "flex-col",
        !isAttached && "gap-2",
        isAttached && "[&>*]:relative [&>*:focus-visible]:z-10 [&>[aria-pressed=true]]:z-1",
        isAttached && orientation === "horizontal" &&
          "[&>*:not(:first-child)]:-ml-[1.5px] [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none",
        isAttached && orientation === "vertical" &&
          "[&>*:not(:first-child)]:-mt-[1.5px] [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none",
        className,
      )}
    />
  ),
);

ButtonGroup.displayName = "ButtonGroup";
