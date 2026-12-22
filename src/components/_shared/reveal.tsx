import { useRef, type ReactNode } from "react";

import { usePresence } from "@/components/_shared/use-presence";
import { cn } from "@/lib/utils";

/** 내용을 높이로 펼치고 접는다. 접히면 DOM에서 빠지고, 처음부터 펼쳐진 것은 움직이지 않는다. */
export function Reveal({ isOpen, children }: { isOpen: boolean; children: ReactNode }) {
  const { isMounted, ref } = usePresence(isOpen);
  const hasToggled = useRef(!isOpen);
  if (!isOpen) hasToggled.current = true;
  if (!isMounted) return null;
  return (
    <div ref={ref} className={cn("grid", hasToggled.current && "ui-motion-reveal")}>
      <div className="min-h-0 min-w-0 overflow-hidden">{children}</div>
    </div>
  );
}
