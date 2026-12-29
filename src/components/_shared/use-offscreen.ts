import { useEffect, type RefObject } from "react";

import { useMotionTrack } from "@/components/_shared/use-motion-track";

let shared: IntersectionObserver | undefined;

/** 화면 밖에 있는 동안 `data-offscreen`을 붙인다. 테마가 끝없이 도는 움직임을 여기서 멈춘다. */
export function useOffscreen(ref: RefObject<HTMLElement | null>) {
  const isTracked = useMotionTrack();
  useEffect(() => {
    const node = ref.current;
    if (!node || !isTracked || typeof IntersectionObserver === "undefined") return;
    shared ??= new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) target.toggleAttribute("data-offscreen", !isIntersecting);
    });
    const observer = shared;
    observer.observe(node);
    return () => {
      observer.unobserve(node);
      node.removeAttribute("data-offscreen");
    };
  }, [ref, isTracked]);
}
