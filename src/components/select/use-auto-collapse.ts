import { type RefObject, useLayoutEffect, useRef, useState } from "react";

interface AutoCollapseOptions {
  isDisabled: boolean;
  /** 고른 값을 보여 주는 요소. */
  textRef: RefObject<HTMLElement | null>;
  /** 바뀌면 다시 잰다. */
  value: string[];
}

/**
 * 트리거 폭에 풀 텍스트가 안 들어가는지 잰다. 폭이 다시 늘어나면 풀 텍스트로 돌아온다.
 * 보이지 않는 span(`rulerRef`)에 풀 텍스트를 그대로 그려 자연 폭을 얻고, 실제 텍스트 칸의 폭과 비교한다.
 */
export function useAutoCollapse({ isDisabled, textRef, value }: AutoCollapseOptions) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const rulerRef = useRef<HTMLSpanElement | null>(null);
  // 배열은 부모가 다시 그릴 때마다 새로 만들어지므로, 고른 값이 실제로 바뀔 때만 다시 재도록 이어 붙여 견준다.
  const valueKey = value.join(",");

  useLayoutEffect(() => {
    if (isDisabled) {
      setIsCollapsed(false);
      return;
    }
    const text = textRef.current;
    const ruler = rulerRef.current;
    if (!text || !ruler) return;

    // sub-pixel 렌더링 오차 보정 위해 -1px 여유.
    const measure = () => setIsCollapsed(ruler.scrollWidth > text.clientWidth - 1);
    measure();

    // 측정 자체가 layout read이므로 RAF로 묶어 ResizeObserver loop 경고 방지.
    const observer = new ResizeObserver(() => requestAnimationFrame(measure));
    observer.observe(text);
    return () => observer.disconnect();
  }, [isDisabled, textRef, valueKey]);

  return { isCollapsed, rulerRef };
}
