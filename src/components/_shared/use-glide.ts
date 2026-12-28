import { useLayoutEffect, useRef, useState, type RefCallback } from "react";

interface Placed {
  cell: HTMLElement;
  start: number;
  end: number;
}

/** 고른 칸의 자리를 목록에 적고 돌려준다. 고른 칸이 없거나 아직 화면에 없으면 null이다. */
function place(list: HTMLElement, cell: HTMLElement | null, before: Placed | null, axis: "x" | "y"): Placed | null {
  const [start, size] = !cell ? [0, 0] : axis === "x" ? [cell.offsetLeft, cell.offsetWidth] : [cell.offsetTop, cell.offsetHeight];
  // 접힌 곳에 있으면 크기가 0이다. 자리로 치면 펼칠 때 0에서 날아온다.
  if (!cell || size === 0) {
    list.style.setProperty("--glide-on", "0");
    return null;
  }
  const now = { cell, start, end: start + size };
  if (before?.cell === cell && before.start === now.start && before.end === now.end) return before;

  if (!before) list.removeAttribute("data-gliding");
  // 같은 칸의 자리가 바뀐 것은 크기가 바뀐 것이지 옮겨 간 것이 아니다.
  if (before && before.cell !== cell && before.start !== start) list.style.setProperty("--glide-direction", start < before.start ? "-1" : "1");
  else if (!before) list.style.setProperty("--glide-direction", "1");
  list.style.setProperty("--glide-start", `${now.start}px`);
  list.style.setProperty("--glide-end", `${now.end}px`);
  list.style.setProperty("--glide-on", "1");
  if (!before) {
    // 새 자리를 먼저 계산시켜야, 이제 켜지는 테마의 전환이 앞의 자리에서 출발하지 않는다.
    void list.offsetWidth;
    list.setAttribute("data-gliding", "");
  }
  return now;
}

/**
 * 고른 칸(짚은 항목)의 자리를 목록 요소에 적는다. 테마가 칸 사이를 옮겨 가는 표시를 그릴 때 쓴다.
 *
 * - `--glide-start`, `--glide-end`: 목록 안쪽에서 잰 시작과 끝(px). 가로는 왼쪽부터, 세로는 위부터다.
 * - `--glide-direction`: 마지막으로 옮겨 간 방향. 오른쪽이나 아래면 1, 왼쪽이나 위면 -1이다.
 * - `--glide-on`: 고른 칸이 있으면 1, 없으면 0. 없어도 마지막 자리는 남긴다.
 * - `data-gliding`: 자리를 잡은 뒤부터 붙는다. 전환을 여기에 걸면 처음 나타날 때는 그 자리에서 나타난다.
 *
 * 돌려준 함수를 목록의 ref에 넘긴다. 목록에 `position`이 있어야 자리가 맞다.
 * 화면에 그려지기 전에 요소에 바로 적으므로 다시 그리지 않는다. React는 자기가 적지 않은 변수를 지우지 않는다.
 */
export function useGlide(axis: "x" | "y", getPicked: () => HTMLElement | null | undefined, isPaused = false) {
  const [list, setList] = useState<HTMLElement | null>(null);
  const placedRef = useRef<Placed | null>(null);
  const watchRef = useRef<{ observer: ResizeObserver; cells: Set<Element> } | null>(null);
  const measure = () => {
    if (list && !isPaused) placedRef.current = place(list, getPicked() ?? null, placedRef.current, axis);
  };
  const measureRef = useRef(measure);

  useLayoutEffect(() => {
    if (!list || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measureRef.current());
    observer.observe(list);
    watchRef.current = { observer, cells: new Set() };
    return () => {
      observer.disconnect();
      watchRef.current = null;
      placedRef.current = null;
    };
  }, [list]);

  useLayoutEffect(() => {
    measureRef.current = measure;
    measure();
    // 앞 칸의 글자나 글꼴이 바뀌어도 고른 칸이 밀리므로 모든 칸을 지켜본다.
    const watch = watchRef.current;
    if (!list || !watch) return;
    for (const cell of watch.cells) {
      if (cell.parentNode === list) continue;
      watch.observer.unobserve(cell);
      watch.cells.delete(cell);
    }
    for (const cell of list.children) {
      if (watch.cells.has(cell)) continue;
      // 기본값은 안쪽 내용의 크기라 여백만 바뀌면 알리지 않는다.
      watch.observer.observe(cell, { box: "border-box" });
      watch.cells.add(cell);
    }
  });

  return setList as RefCallback<HTMLElement>;
}
