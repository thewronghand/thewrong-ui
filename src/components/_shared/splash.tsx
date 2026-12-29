import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import type { Side } from "@floating-ui/react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";
import type { SLOTS } from "@/theme/slots";

type Attributes = (typeof SLOTS)["splash"]["values"];

interface SplashProps {
  /** 방울이 튀어나오는 패널. */
  of: Attributes["of"][number];
  /** 패널이 뜬 쪽. */
  side?: Side;
  type?: Attributes["type"][number];
  panel: RefObject<HTMLElement | null>;
  /** 켜질 때마다 한 번 튄다. */
  isShown: boolean;
  /** 패널과 같은 자리를 잡는 클래스와 스타일. 크기는 여기서 잰다. */
  className?: string;
  style?: CSSProperties;
}

/**
 * 패널 뒤에서 한 번 튀는 방울. 패널은 넘친 것을 자르므로 바로 앞 형제로 그린다.
 * 방울의 자리와 시간은 테마가 `splash` 이름표에 적고, 그 애니메이션이 모두 끝나면 사라진다.
 */
export function Splash({ of, side, type, panel, isShown, className, style }: SplashProps) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isShown) return;
    // 떠 있는 패널은 자리와 최대 크기가 그려진 뒤에 정해진다.
    const frame = requestAnimationFrame(() => {
      const node = panel.current;
      if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (!(parseFloat(getComputedStyle(node).getPropertyValue("--splash-drops")) > 0)) return;
      setSize({ width: node.offsetWidth, height: node.offsetHeight });
    });
    return () => {
      cancelAnimationFrame(frame);
      setSize(null);
    };
  }, [isShown, panel]);

  useEffect(() => {
    const box = boxRef.current;
    if (!size || !box) return;
    let isCancelled = false;
    const drops = (box.getAnimations?.({ subtree: true }) ?? []).filter((animation) => Number.isFinite(animation.effect?.getComputedTiming().endTime));
    void Promise.allSettled(drops.map((animation) => animation.finished)).then(() => {
      if (!isCancelled) setSize(null);
    });
    return () => {
      isCancelled = true;
    };
  }, [size]);

  if (!size) return null;
  return (
    <div
      {...slot("splash", { of })}
      data-side={side}
      data-type={type}
      ref={boxRef}
      aria-hidden="true"
      // contain: 바깥으로 튀는 방울이 스크롤을 만들지 않게 한다.
      className={cn("contain-layout", className)}
      // react-hot-toast는 안쪽 요소가 모두 포인터를 받게 한다.
      style={{ ...style, ...size, pointerEvents: "none" }}
    />
  );
}
