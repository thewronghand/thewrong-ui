import type { HTMLAttributes, ReactNode, Ref } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

interface EmptyChartProps extends HTMLAttributes<HTMLDivElement> {
  rootRef: Ref<HTMLDivElement>;
  type: "bar" | "line" | "pie";
  height: number | string;
  children: ReactNode;
}

/** 그릴 값이 없을 때 차트와 같은 자리를 차지하는 안내. */
export function EmptyChart({ rootRef, type, height, className, style, children, ...props }: EmptyChartProps) {
  return (
    <div {...slot("chart", { type })} role="group" {...props} ref={rootRef} className={cn("flex w-full items-center justify-center text-sm text-fg-muted", className)} style={{ height, ...style }}>
      {children}
    </div>
  );
}
