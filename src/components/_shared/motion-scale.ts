/** 테마가 정한 움직임 배율. CSS로 움직이지 못하는 곳에서 시간에 곱한다. */
export function motionScale(element: Element | null = typeof document === "undefined" ? null : document.documentElement): number {
  if (!element) return 1;
  const scale = parseFloat(getComputedStyle(element).getPropertyValue("--motion-scale"));
  return Number.isFinite(scale) ? scale : 1;
}
