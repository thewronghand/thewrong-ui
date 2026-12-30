import { useLayoutEffect, useRef, type RefObject } from "react";

import { markNew } from "@/components/_shared/mark-new";
import { motionScale } from "@/components/_shared/motion-scale";

const DURATION_MS = 180;
const EASING = "cubic-bezier(0, 0, 0.2, 1)";
/** 이보다 많으면 매번 위치를 재는 비용이 커서 움직이지 않는다. */
const MAX_ITEMS = 200;

/**
 * 목록에 항목이 더해지면 커지며 나타나고, 빠지면 나머지가 자리를 채우며 미끄러진다.
 * 처음 그릴 때는 움직이지 않는다. 더해진 항목에 이름표가 있으면 움직임이 끝날 때까지 `data-new`를 붙인다. `ref`는 항목들의 바로 위 요소에 붙인다.
 * 항목이 있어도 목록을 숨길 수 있으면 `isShown`으로 알린다. 다시 보일 때 있던 것을 새로 온 것으로 보지 않는다.
 */
export function useListMotion(ref: RefObject<HTMLElement | null>, isShown = true) {
  const positionsRef = useRef<Map<Element, { left: number; top: number } | null> | null>(null);

  // 항목이 바뀌었는지는 호출부가 알려 주지 않으므로 그릴 때마다 견준다.
  useLayoutEffect(() => {
    const container = ref.current;
    if (!container) {
      // 항목이 하나도 없어 목록을 그리지 않은 것이다. 처음 더한 항목도 새로 온 것이다.
      positionsRef.current = isShown ? new Map() : null;
      return;
    }
    const children = Array.from(container.children) as HTMLElement[];
    const isMany = children.length > MAX_ITEMS;
    const previous = positionsRef.current;
    // 많을 때도 무엇이 있었는지는 적어 둔다. 줄어든 뒤에 이미 있던 것을 새로 온 것으로 보지 않는다.
    const next = new Map(children.map((child) => [child as Element, isMany ? null : { left: child.offsetLeft, top: child.offsetTop }]));
    positionsRef.current = next;
    // 개수도 구성도 그대로면 폭이 바뀐 것이라 따라 움직이지 않는다.
    if (isMany || !previous || (previous.size === next.size && children.every((child) => previous.has(child)))) return;
    const arrived = children.filter((child) => !previous.has(child) && child.dataset.ui);
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = isStill ? 0 : DURATION_MS * motionScale(container);
    if (duration === 0) {
      markNew(arrived);
      return;
    }

    for (const [child, position] of next) {
      const before = previous.get(child);
      if (!previous.has(child)) {
        child.animate?.([{ opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1 }], { duration, easing: EASING });
      } else if (before && position && (before.left !== position.left || before.top !== position.top)) {
        child.animate?.(
          [{ translate: `${before.left - position.left}px ${before.top - position.top}px` }, { translate: "0 0" }],
          { duration, easing: EASING },
        );
      }
    }
    markNew(arrived);
  });
}
