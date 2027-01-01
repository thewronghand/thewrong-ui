import { useLayoutEffect, useRef, useState } from "react";

interface CollapsingTextProps {
  /** 자리가 있으면 보여 주는 글. */
  full: string;
  /** `full`이 들어가지 않을 때 대신 보여 주는 글. `full`보다 길면 쓰지 않는다. */
  collapsed: string;
}

/** 글을 DOM에 한 번 더 넣지 않고 자리만 차지하게 한다. 그대로 넣으면 앱의 테스트가 트리거의 글을 두 번 읽는다. */
const HIDDEN_TEXT = "block w-max before:content-[attr(data-text)]";

/**
 * 자리가 모자라면 짧은 글로 바꾸고, 다시 넓어지면 돌아온다.
 *
 * 보이는 글은 칸의 폭을 정하지 않는다(`w-0 min-w-full`). 폭이 내용에 맞춰지는 칸에서 보이는 글이 폭을 정하면, 글을 바꿀 때마다
 * 폭이 달라져 판단이 끝없이 뒤집힌다. 폭은 무엇을 보이든 둘 중 짧은 글이 정하므로, 긴 이름이 옆 칸의 자리를 빼앗지도 않는다.
 */
export function CollapsingText({ full, collapsed }: CollapsingTextProps) {
  const [isLonger, setIsLonger] = useState(false);
  const [isFitting, setIsFitting] = useState(true);
  const visibleRef = useRef<HTMLSpanElement | null>(null);
  const fullRef = useRef<HTMLSpanElement | null>(null);
  const collapsedRef = useRef<HTMLSpanElement | null>(null);

  useLayoutEffect(() => {
    const parts = [visibleRef.current, fullRef.current, collapsedRef.current];
    const measure = () => {
      const [room = 0, fullWidth = 0, collapsedWidth = 0] = parts.map((part) => part?.getBoundingClientRect().width);
      setIsLonger(fullWidth > collapsedWidth);
      setIsFitting(fullWidth <= room);
    };
    measure();
    // 글꼴이 늦게 와서 글의 폭만 바뀔 때도 다시 잰다.
    const observer = new ResizeObserver(measure);
    for (const part of parts) if (part) observer.observe(part);
    return () => observer.disconnect();
  }, [full, collapsed]);

  return (
    <>
      <span ref={visibleRef} className="block w-0 min-w-full truncate">{isLonger && !isFitting ? collapsed : full}</span>
      <span aria-hidden className="invisible block h-0 overflow-hidden">
        <span data-text={isLonger ? collapsed : full} className={HIDDEN_TEXT} />
        <span className="block w-0">
          <span ref={fullRef} data-text={full} className={HIDDEN_TEXT} />
          <span ref={collapsedRef} data-text={collapsed} className={HIDDEN_TEXT} />
        </span>
      </span>
    </>
  );
}
