/** 테마가 정한 움직임 배율. CSS로 움직이지 못하는 곳에서 시간에 곱한다. */
export function motionScale(element: Element | null = typeof document === "undefined" ? null : document.documentElement): number {
  if (!element) return 1;
  const scale = parseFloat(getComputedStyle(element).getPropertyValue("--motion-scale"));
  return Number.isFinite(scale) ? scale : 1;
}

/** 끊어 움직일 때 한 칸에 머무는 시간. */
export const STEP_MS = 50;

/** 테마가 정한 끊어 옮기는 횟수(`--motion-steps`). 1 이하면 끊을 것이 없어 0으로 본다. */
export function motionSteps(element: Element): number {
  const steps = parseInt(getComputedStyle(element).getPropertyValue("--motion-steps"), 10);
  return steps > 1 ? steps : 0;
}

/** `steps`번에 나눠 옮긴다. 첫 칸은 바로 옮기고, 멈추는 함수를 돌려준다. */
export function runSteps(steps: number, move: (progress: number) => void, onEnd?: () => void): () => void {
  let step = 0;
  const advance = () => {
    step += 1;
    move(step / steps);
    if (step < steps) return;
    clearInterval(timer);
    onEnd?.();
  };
  const timer = setInterval(advance, STEP_MS);
  advance();
  return () => clearInterval(timer);
}
