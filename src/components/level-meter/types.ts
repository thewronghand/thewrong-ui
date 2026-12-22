import type { ComponentPropsWithoutRef } from "react";

export interface LevelMeterProps extends Omit<
  ComponentPropsWithoutRef<"div">,
  "role" | "aria-valuenow" | "aria-valuemin" | "aria-valuemax" | "children"
> {
  /** 지금 크기. **0~100 스케일이다.** dB 같은 단위는 소비처에서 변환해 넘긴다. */
  value: number;
  /** 칸 수. 기본 24. */
  segments?: number;
  /** 접근성 이름. 값이 매우 자주 바뀌고 소리로도 알 수 있으면 `aria-hidden`을 넘긴다. */
  "aria-label"?: string;
}
