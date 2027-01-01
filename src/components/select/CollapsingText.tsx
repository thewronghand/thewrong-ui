import { useLayoutEffect, useRef, useState } from "react";

interface CollapsingTextProps {
  /** 자리가 있으면 보여 주는 글. */
  full: string;
  /** `full`이 한 줄에 들어가지 않을 때 대신 보여 주는 글. */
  collapsed: string;
}

/** 글을 DOM에 한 번 더 넣지 않고 자리만 차지하게 한다. 그대로 넣으면 앱의 테스트가 트리거의 글을 두 번 읽는다. */
const TEXT_FROM_ATTRIBUTE = "before:content-[attr(data-text)]";

/**
 * 자리가 모자라면 짧은 글로 바꾸고, 다시 넓어지면 돌아온다.
 *
 * 보이는 글은 칸의 폭을 정하지 않는다(`w-0 min-w-full`). 폭이 내용에 맞춰지는 칸에서 보이는 글이 폭을 정하면, 글을 바꿀 때마다
 * 폭이 달라져 판단이 끝없이 뒤집힌다. 폭은 늘 함께 있는 숨은 글 둘이 정한다. 자리가 있으면 `full`만큼 넓어지고, 좁아도 `collapsed`만큼은 지킨다.
 */
export function CollapsingText({ full, collapsed }: CollapsingTextProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const fullRef = useRef<HTMLSpanElement | null>(null);

  useLayoutEffect(() => {
    const text = fullRef.current;
    const block = text?.parentElement;
    if (!text || !block) return;

    // 숨은 `full`은 자리가 모자라면 줄이 바뀐다. 폭을 숫자로 견주지 않으므로 소수점 오차가 없다.
    const measure = () => setIsCollapsed(text.getClientRects().length > 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(block);
    return () => observer.disconnect();
  }, [full]);

  return (
    <>
      <span className="block w-0 min-w-full truncate">{isCollapsed ? collapsed : full}</span>
      <span aria-hidden className="invisible block h-0 overflow-hidden">
        <span data-text={collapsed} className={`block ${TEXT_FROM_ATTRIBUTE}`} />
        <span className="block whitespace-normal wrap-anywhere">
          <span ref={fullRef} data-text={full} className={TEXT_FROM_ATTRIBUTE} />
        </span>
      </span>
    </>
  );
}
