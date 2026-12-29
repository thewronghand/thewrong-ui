import type { PointerEvent } from "react";

/** 누른 자리를 버튼에 `--press-x`, `--press-y`(px)로 적는다. 쓰는 테마(`--motion-track`)에서만 잰다. */
export function markPressPoint({ currentTarget: node, clientX, clientY }: PointerEvent<HTMLElement>) {
  if (!(parseFloat(getComputedStyle(node).getPropertyValue("--motion-track")) > 0)) return;
  const { left, top } = node.getBoundingClientRect();
  node.style.setProperty("--press-x", `${clientX - left}px`);
  node.style.setProperty("--press-y", `${clientY - top}px`);
}
