import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * 메시지가 한 줄을 넘는지. 가로로 놓았을 때의 폭으로 그린 보이지 않는 요소에 ref를 주고 잰다.
 * 요소가 생기고 사라지는 것은 시트를 따르므로 `sheet`가 바뀌면 다시 붙는다.
 */
export function useIsMultiLine(message: ReactNode, sheet: HTMLElement | null) {
  const measureRef = useRef<HTMLDivElement | null>(null);
  const [isMultiLine, setIsMultiLine] = useState(false);
  useEffect(() => {
    const node = measureRef.current;
    if (!node) return;
    const measure = () => {
      const lineHeight = parseFloat(window.getComputedStyle(node).lineHeight);
      if (!Number.isFinite(lineHeight) || lineHeight <= 0) return;
      // 1.5px 보정 — 서브픽셀 라운딩으로 인한 false positive 방지.
      setIsMultiLine(node.scrollHeight > lineHeight + 1.5);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [message, sheet]);
  return { measureRef, isMultiLine };
}
