import { useLayoutEffect, useRef } from "react";

const GAP = 16;

/** 순서를 지키며 이어서 나눌 때, 가장 긴 단이 가장 짧아지는 높이를 찾아 카드마다 몇 번째 단인지 돌려준다. */
export function splitIntoColumns(heights: readonly number[], count: number): number[] {
  const fill = (limit: number) => {
    let [column, used] = [0, 0];
    return heights.map((height) => {
      if (used > 0 && used + height > limit) [column, used] = [column + 1, 0];
      used += height;
      return column;
    });
  };
  let [low, high] = [Math.max(0, ...heights), heights.reduce((sum, height) => sum + height, 0)];
  while (high - low > 1) {
    const middle = (low + high) / 2;
    if ((fill(middle).pop() ?? 0) < count) high = middle;
    else low = middle;
  }
  return fill(high);
}

/** 높이가 제각각인 카드를 단에 쌓는다. 한 장의 높이가 바뀌면 그 단의 아래 카드만 밀린다. */
export function useStack() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const wall = ref.current;
    if (!wall) return;
    const cards = [...wall.children].filter((child) => child instanceof HTMLElement);
    const measure = () => cards.map((card) => Math.ceil(card.getBoundingClientRect().height) + GAP);
    let known: number[] = [];
    let count = 0;
    const place = () => {
      const heights = measure();
      const next = Number(getComputedStyle(wall).getPropertyValue("--wall-columns"));
      // 테마, 글꼴, 화면 폭이 바뀌면 여러 장이 함께 바뀐다. 한두 장이면 누른 카드가 다른 단으로 옮겨 가지 않게 단을 그대로 둔다.
      if (next !== count || heights.filter((height, index) => height !== known[index]).length > 2) {
        const columns = splitIntoColumns(heights, next);
        cards.forEach((card, index) => (card.style.gridColumn = `${columns[index]! + 1}`));
      }
      heights.forEach((height, index) => {
        if (height !== known[index]) cards[index]!.style.gridRow = `span ${height}`;
      });
      known = heights;
      count = next;
    };
    place();
    const observer = new ResizeObserver(place);
    for (const card of cards) observer.observe(card, { box: "border-box" });
    return () => observer.disconnect();
  }, []);
  return ref;
}
