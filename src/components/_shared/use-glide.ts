import { useLayoutEffect, useRef, useState, type RefCallback, type RefObject } from "react";

import { useMotionTrack } from "@/components/_shared/use-motion-track";

interface Placed {
  cell: HTMLElement;
  start: number;
  end: number;
}

/** 자리를 적을 곳. `list`에는 테마가 쓸 변수를, `mark`에는 자리를 바로 적는다. */
interface Targets {
  list: HTMLElement | null;
  mark: HTMLElement | null;
}

let writes: (() => void)[] = [];
let fresh: HTMLElement[] = [];

/** 함께 바뀐 목록을 모두 잰 뒤에, 화면에 그려지기 전에 한꺼번에 적는다. 재고 적기를 번갈아 하면 목록마다 화면을 다시 계산한다. */
function enqueue(write: () => void) {
  if (writes.push(write) > 1) return;
  queueMicrotask(() => {
    const ready = writes;
    writes = [];
    for (const run of ready) run();
    if (fresh.length === 0) return;
    const placed = fresh;
    fresh = [];
    // 새 자리가 한 번 그려진 뒤에 전환을 켜야 앞의 자리에서 날아오지 않는다. 다음 프레임의 콜백은 이번 화면을 그리기 전에 불릴 수 있어 한 번 더 기다린다.
    requestAnimationFrame(() => requestAnimationFrame(() => placed.forEach((target) => target.setAttribute("data-gliding", ""))));
  });
}

/** 고른 칸의 자리를 적고 돌려준다. 고른 칸이 없거나 아직 화면에 없으면 null이다. */
function place({ list, mark }: Targets, cell: HTMLElement | null, before: Placed | null, axis: "x" | "y"): Placed | null {
  const [start, size] = !cell ? [0, 0] : axis === "x" ? [cell.offsetLeft, cell.offsetWidth] : [cell.offsetTop, cell.offsetHeight];
  // 접힌 곳에 있으면 크기가 0이다. 자리로 치면 펼칠 때 0에서 날아온다.
  if (!cell || size === 0) {
    enqueue(() => {
      list?.style.setProperty("--glide-on", "0");
      if (mark) mark.style.display = "none";
    });
    return null;
  }
  const now = { cell, start, end: start + size };
  if (before?.cell === cell && before.start === now.start && before.end === now.end) return before;

  enqueue(() => {
    // 숨어 있다가 처음 나타나는 요소에는 전환이 걸리지 않아, 앞의 자리에서 날아오지 않는다.
    if (mark) Object.assign(mark.style, { transform: `translateX(${start}px)`, width: `${size}px`, display: "" });
    if (!list) return;
    if (!before) {
      list.removeAttribute("data-gliding");
      list.style.setProperty("--glide-direction", "1");
      fresh.push(list);
      // 같은 칸의 자리가 바뀐 것은 크기가 바뀐 것이지 옮겨 간 것이 아니다.
    } else if (before.cell !== cell && before.start !== start) list.style.setProperty("--glide-direction", start < before.start ? "-1" : "1");
    list.style.setProperty("--glide-start", `${now.start}px`);
    list.style.setProperty("--glide-end", `${now.end}px`);
    list.style.setProperty("--glide-on", "1");
  });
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
 * 재는 일은 목록이 길면 무거워서, 테마가 `--motion-track`을 켰을 때만 한다.
 * 컴포넌트가 스스로 그리는 가로 표시가 있으면 `mark`로 넘긴다. 테마와 상관없이 재서 그 요소의 자리와 폭을 옮긴다. 자리를 알기 전까지는 숨기므로 `display: none`으로 시작한다.
 * 돌려준 함수를 목록의 ref에 넘긴다. 목록에 `position`이 있어야 자리가 맞다.
 * 화면에 그려지기 전에 요소에 바로 적으므로 다시 그리지 않는다. React는 자기가 적지 않은 변수를 지우지 않는다.
 */
export function useGlide(axis: "x" | "y", getPicked: () => HTMLElement | null | undefined, { isPaused = false, mark }: { isPaused?: boolean; mark?: RefObject<HTMLElement | null> } = {}) {
  const isTracked = useMotionTrack();
  const isOn = isTracked || mark !== undefined;
  const [list, setList] = useState<HTMLElement | null>(null);
  const placedRef = useRef<Placed | null>(null);
  const watchRef = useRef<{ observer: ResizeObserver; cells: Set<Element> } | null>(null);
  const measure = () => {
    if (!list || !isOn || isPaused) return;
    placedRef.current = place({ list: isTracked ? list : null, mark: mark?.current ?? null }, getPicked() ?? null, placedRef.current, axis);
  };
  const measureRef = useRef(measure);

  useLayoutEffect(() => {
    if (!list || !isOn || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measureRef.current());
    observer.observe(list);
    watchRef.current = { observer, cells: new Set() };
    return () => {
      observer.disconnect();
      watchRef.current = null;
      placedRef.current = null;
    };
  }, [list, isOn, isTracked]);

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
