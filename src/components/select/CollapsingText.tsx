import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

interface CollapsingTextProps {
  /** 자리가 있으면 보여 주는 글. */
  full: string;
  /** `full`이 들어가지 않을 때 대신 보여 주는 글. `full`보다 길면 쓰지 않는다. */
  collapsed: string;
}

/** 글을 DOM에 한 번 더 넣지 않고 자리만 차지하게 한다. 그대로 넣으면 앱의 테스트가 트리거의 글을 두 번 읽는다. */
const HIDDEN_TEXT = "block w-max before:content-[attr(data-text)]";

/** 소수점까지의 폭. `transform`으로 키우거나 줄인 것은 세지 않는다. */
const readWidth = (element: Element) => parseFloat(getComputedStyle(element).width);

/**
 * 지금 칸에 `full`이 들어가고, `full`이 칸의 폭을 정하게 해도 자리가 남을 때만 `full`을 보인다.
 * - 지금 칸만 보면, 폭이 내용에 맞춰지는 칸에서는 글을 바꿀 때마다 폭도 바뀌어 판단이 끝없이 뒤집힌다.
 * - `full`이 폭을 정하게 한 것만 보면, 남는 폭을 나눠 갖는 줄에서 앞 칸이 옆 칸의 자리를 가져간다.
 *
 * 내용에 꼭 맞는 칸(남는 자리 0)도 줄인다. 그런 칸에서 긴 이름을 보이면 옆 칸이 밀린다.
 */
function shouldCollapse(cell: Element, cellWidth: number, ruler: HTMLElement, full: Element, collapsed: Element) {
  const fullWidth = readWidth(full);
  if (fullWidth <= readWidth(collapsed)) return false;
  if (cellWidth - fullWidth < 1) return true;
  ruler.style.width = "max-content";
  const room = readWidth(cell);
  ruler.style.width = "";
  return room - fullWidth < 1;
}

const pending = new Map<Element, (cellWidth: number) => void>();

/**
 * 다음 장면에서 폭을 재어 글을 정한다. ResizeObserver 안에서 폭을 바꾸면 경고가 난다.
 * - 칸의 폭은 아무도 바뀌기 전에 모두 읽는다. 차례가 와서 읽으면 앞 칸이 바꾼 폭을 보게 되어, 나란한 똑같은 칸끼리도 글이 달라진다.
 * - 글은 하나씩 그린다. 한꺼번에 바꾸면 서로의 자리를 보지 못해, 함께 늘었다 함께 줄기를 되풀이한다.
 */
function measureNextFrame(cell: Element, decide: (cellWidth: number) => void) {
  if (pending.size === 0) requestAnimationFrame(measurePending);
  pending.set(cell, decide);
}

function measurePending() {
  const jobs = Array.from(pending, ([cell, decide]) => ({ cellWidth: readWidth(cell), decide }));
  pending.clear();
  for (const { cellWidth, decide } of jobs) flushSync(() => decide(cellWidth));
}

/** 자리가 모자라면 짧은 글로 바꾸고, 다시 넓어지면 돌아온다. */
export function CollapsingText({ full, collapsed }: CollapsingTextProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const rulerRef = useRef<HTMLSpanElement | null>(null);
  const fullRef = useRef<HTMLSpanElement | null>(null);
  const collapsedRef = useRef<HTMLSpanElement | null>(null);

  useLayoutEffect(() => {
    const [ruler, fullText, collapsedText] = [rulerRef.current, fullRef.current, collapsedRef.current];
    const cell = ruler?.parentElement;
    if (!ruler || !cell || !fullText || !collapsedText) return;
    const check = (cellWidth: number) => shouldCollapse(cell, cellWidth, ruler, fullText, collapsedText);
    setIsCollapsed(check(readWidth(cell)));

    const observer = new ResizeObserver(() => measureNextFrame(cell, (cellWidth) => setIsCollapsed(check(cellWidth))));
    // 글꼴이 늦게 오면 글의 폭만 바뀐다.
    for (const element of [cell, fullText, collapsedText]) observer.observe(element);
    return () => {
      pending.delete(cell);
      observer.disconnect();
    };
  }, [full, collapsed]);

  return (
    <>
      {isCollapsed ? collapsed : full}
      <span ref={rulerRef} aria-hidden className="invisible block h-0 w-0 overflow-hidden">
        <span ref={fullRef} data-text={full} className={HIDDEN_TEXT} />
        <span ref={collapsedRef} data-text={collapsed} className={HIDDEN_TEXT} />
      </span>
    </>
  );
}
