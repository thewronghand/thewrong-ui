import { useReducedMotion } from "motion/react";
import { useSyncExternalStore } from "react";

import { motionScale } from "@/components/_shared/motion-scale";

/** 테마의 배율을 곱한 시간(초). */
export const seconds = (value: number) => value * motionScale();

/** 테마의 배율만큼 빨라지거나 느려지는 스프링. 출렁이는 정도는 그대로다. */
export function spring(damping: number, stiffness: number) {
  // 배율이 0이면 useStillMotion이 스프링 대신 즉시 이동을 고른다.
  const scale = motionScale() || 1;
  return { type: "spring", damping: damping / scale, stiffness: stiffness / scale ** 2 } as const;
}

const subscribe = () => () => {};

/** 움직이지 않아야 하면 true. 사용자의 움직임 감소 설정과 테마의 `motion: "none"`을 함께 본다. */
export function useStillMotion(): boolean {
  const isReduced = useReducedMotion();
  const isOff = useSyncExternalStore(subscribe, () => motionScale() === 0, () => false);
  return Boolean(isReduced) || isOff;
}
