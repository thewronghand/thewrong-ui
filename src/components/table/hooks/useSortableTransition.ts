import { useThemedMotion } from "@/components/_shared/themed-motion";
import { STEP_MS } from "@/components/_shared/motion-scale";

/** 끌어 옮기는 동안 옆 칸이 비켜나는 움직임. */
export function useSortableTransition() {
  const { isStill, steps, seconds } = useThemedMotion();
  // 비켜나는 거리가 짧아 여러 번 끊으면 늦게 따라온다.
  if (steps > 0) return { duration: 3 * STEP_MS, easing: "steps(3, jump-start)" };
  return isStill ? null : { duration: seconds(0.2) * 1000, easing: "ease" };
}
