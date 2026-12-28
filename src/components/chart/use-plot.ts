import { useCallback, useLayoutEffect, useState } from "react";

/** 요소의 크기(px)를 따라간다. 아직 그려지지 않았으면 0이다. */
export function useSize<E extends HTMLElement>() {
  const [element, ref] = useState<E | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    if (!element) return;
    const measure = () => {
      const { offsetWidth: width, offsetHeight: height } = element;
      setSize((current) => (current.width === width && current.height === height ? current : { width, height }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return { ref, element, ...size };
}

/**
 * 테마가 정한 도트 한 칸의 크기(`--chart-dot`)와 선 굵기. 도트가 0이면 매끈하게 그린다.
 * CSS로는 곡선을 네모로 찍을 수 없어 값을 읽어 온다.
 */
export function useDot(element: HTMLElement | null) {
  const [dot, setDot] = useState({ size: 0, thickness: 2 });
  const read = useCallback(() => {
    if (!element) return;
    const style = getComputedStyle(element);
    const size = parseFloat(style.getPropertyValue("--chart-dot")) || 0;
    const thickness = parseFloat(style.getPropertyValue("--chart-line-width")) || 2;
    setDot((current) => (current.size === size && current.thickness === thickness ? current : { size, thickness }));
  }, [element]);
  useLayoutEffect(() => {
    if (!element) return;
    read();
    const observer = new MutationObserver(read);
    const options = { attributes: true, attributeFilter: ["data-theme", "class", "style"] };
    observer.observe(document.documentElement, options);
    const scope = element.closest("[data-theme]");
    if (scope && scope !== document.documentElement) observer.observe(scope, options);
    return () => observer.disconnect();
  }, [element, read]);
  return dot;
}
