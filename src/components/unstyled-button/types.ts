import type { ComponentPropsWithoutRef } from "react";

/** 포커스 링을 버튼 바깥에 그릴지 안쪽에 그릴지. */
export type UnstyledButtonFocusRing = "outside" | "inset";

export interface UnstyledButtonProps extends ComponentPropsWithoutRef<"button"> {
  /**
   * 키보드 포커스 링 위치. 부모가 `overflow-hidden`이거나 옆 요소가 붙어 있어 바깥 링이 잘리거나 가려지면
   * `"inset"`을 쓴다. 반대로 버튼 가장자리에 늘이기 손잡이 같은 요소가 겹치면 안쪽 링이 가려지므로 `"outside"`를 쓴다.
   * @default "outside"
   */
  focusRing?: UnstyledButtonFocusRing;
}
