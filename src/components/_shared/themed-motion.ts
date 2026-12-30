import { useReducedMotion, type Transition } from "motion/react";
import { useContext, useMemo, useSyncExternalStore, type CSSProperties } from "react";

import { motionScale, motionSteps, STEP_MS } from "@/components/_shared/motion-scale";
import { ThemeScopeContext } from "@/lib/theme-scope";

export interface ThemedMotion {
  /** 움직이지 않아야 하면 true. 사용자의 움직임 감소 설정과 테마의 `motion: "none"`을 함께 본다. */
  isStill: boolean;
  /** 끊어 움직이는 횟수. 부드럽게 움직이거나 움직이지 않아야 하면 0이다. */
  steps: number;
  /** 테마의 배율을 곱한 시간(초). 움직이지 않아야 하면 0이다. */
  seconds: (value: number) => number;
  /** 테마의 배율만큼 빨라지거나 느려지는 스프링. 출렁이는 정도는 그대로다. */
  spring: (damping: number, stiffness: number) => Transition;
  /** 자리를 옮기는 움직임. 끊는 테마에서는 `smooth` 대신 `--motion-steps`번에 나눠 옮긴다. */
  move: (smooth: Transition) => Transition;
  /** `move`와 같은 박자를 CSS `animation`의 시간과 곡선으로 적은 것. 옮기는 것과 함께 옅어지는 막에 쓴다. */
  cssMove: (seconds: number, ease?: string) => string;
}

/** 누르자마자 첫 칸을 옮긴다. motion 11에는 없는 모양이라 직접 만든다. */
const jump = (steps: number) => (progress: number) => Math.min(1, Math.floor(progress * steps + 1) / steps);

/** `ui-motion-fade`가 나타나고 사라지는 시간과 곡선. */
export const fadeStyle = (enter: string, exit = enter) => ({ "--fade-in": enter, "--fade-out": exit }) as CSSProperties;

const subscribe = () => () => {};

/** 이 자리의 테마가 정한 움직임. `ThemeScope`로 감쌌으면 페이지가 아니라 감싼 테마를 따른다. */
export function useThemedMotion(): ThemedMotion {
  const isReduced = Boolean(useReducedMotion());
  const scope = useContext(ThemeScopeContext);
  const read = () => {
    const element = scope?.element.current ?? document.documentElement;
    return `${motionScale(element)} ${motionSteps(element)}`;
  };
  const values = useSyncExternalStore(subscribe, read, () => "1 0");

  return useMemo(() => {
    const [scale = 1, themeSteps = 0] = values.split(" ").map(Number);
    const isStill = isReduced || scale === 0;
    const steps = isReduced ? 0 : themeSteps;
    const still: Transition = { duration: 0 };
    return {
      isStill,
      steps,
      seconds: (value) => (isStill ? 0 : value * scale),
      spring: (damping, stiffness) =>
        isStill ? still : { type: "spring", damping: damping / scale, stiffness: stiffness / scale ** 2 },
      move: (smooth) => {
        if (steps > 0) return { type: "tween", duration: (steps * STEP_MS) / 1000, ease: jump(steps) };
        return isStill ? still : smooth;
      },
      cssMove: (value, ease = "ease-in-out") =>
        steps > 0 ? `${steps * STEP_MS}ms steps(${steps}, start)` : `${isStill ? 0 : value * scale * 1000}ms ${ease}`,
    };
  }, [isReduced, values]);
}
