import { useLayoutEffect, useRef, type RefObject } from "react";

import { motionScale } from "@/components/_shared/motion-scale";

const DURATION_MS = 180;
const EASING = "cubic-bezier(0, 0, 0.2, 1)";
/** 이보다 많으면 매번 위치를 재는 비용이 커서 움직이지 않는다. */
const MAX_ITEMS = 200;

/**
 * 목록에 항목이 더해지면 커지며 나타나고, 빠지면 나머지가 자리를 채우며 미끄러진다.
 * 처음 그릴 때는 움직이지 않는다. `ref`는 항목들의 바로 위 요소에 붙인다.
 */
export function useListMotion(ref: RefObject<HTMLElement | null>) {
  const positionsRef = useRef<Map<Element, { left: number; top: number }> | null>(null);

  // 항목이 바뀌었는지는 호출부가 알려 주지 않으므로 그릴 때마다 견준다.
  useLayoutEffect(() => {
    const container = ref.current;
    if (!container) {
      positionsRef.current = null;
      return;
    }
    const children = Array.from(container.children) as HTMLElement[];
    if (children.length > MAX_ITEMS) return;
    const previous = positionsRef.current;
    const next = new Map(children.map((child) => [child as Element, { left: child.offsetLeft, top: child.offsetTop }]));
    positionsRef.current = next;
    // 개수도 구성도 그대로면 폭이 바뀐 것이라 따라 움직이지 않는다.
    if (!previous || (previous.size === next.size && children.every((child) => previous.has(child)))) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const duration = DURATION_MS * motionScale(container);
    if (duration === 0) return;

    for (const [child, position] of next) {
      const before = previous.get(child);
      if (!before) {
        child.animate?.([{ opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1 }], { duration, easing: EASING });
      } else if (before.left !== position.left || before.top !== position.top) {
        child.animate?.(
          [{ translate: `${before.left - position.left}px ${before.top - position.top}px` }, { translate: "0 0" }],
          { duration, easing: EASING },
        );
      }
    }
  });
}
