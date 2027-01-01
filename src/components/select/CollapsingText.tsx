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
function shouldCollapse(ruler: HTMLElement, full: Element, collapsed: Element) {
  const cell = ruler.parentElement;
  const fullWidth = readWidth(full);
  if (!cell || fullWidth <= readWidth(collapsed)) return false;
  const lacksRoom = () => readWidth(cell) - fullWidth < 1;
  if (lacksRoom()) return true;
  ruler.style.width = "max-content";
  const isLacking = lacksRoom();
  ruler.style.width = "";
  return isLacking;
}

/** 자리가 모자라면 짧은 글로 바꾸고, 다시 넓어지면 돌아온다. */
export function CollapsingText({ full, collapsed }: CollapsingTextProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const rulerRef = useRef<HTMLSpanElement | null>(null);
  const fullRef = useRef<HTMLSpanElement | null>(null);
  const collapsedRef = useRef<HTMLSpanElement | null>(null);

  useLayoutEffect(() => {
    const [ruler, fullText, collapsedText] = [rulerRef.current, fullRef.current, collapsedRef.current];
    if (!ruler?.parentElement || !fullText || !collapsedText) return;
    const check = () => shouldCollapse(ruler, fullText, collapsedText);
    setIsCollapsed(check());

    // ResizeObserver 안에서 폭을 바꾸면 경고가 나므로 다음 장면에서 잰다.
    // 바로 그려야 한 줄에 놓인 여럿이 차례로 앞의 결과를 보고 정한다. 한꺼번에 바꾸면 함께 늘었다 함께 줄기를 되풀이한다.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => flushSync(() => setIsCollapsed(check())));
    });
    // 글꼴이 늦게 오면 글의 폭만 바뀐다.
    for (const element of [ruler.parentElement, fullText, collapsedText]) observer.observe(element);
    return () => {
      cancelAnimationFrame(frame);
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
