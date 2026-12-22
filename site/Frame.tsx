import type { CSSProperties, ReactNode } from "react";

/** 화면 전체를 쓰는 틀. 고정된 상자 안에 줄여서 보여 준다. */
export const FRAMED: readonly string[] = ["app-shell", "table-page-layout"];

export function Frame({ height, scale = 1, children }: { height: number; scale?: number; children: ReactNode }) {
  const inner: CSSProperties = { width: `${100 / scale}%`, height: height / scale, transform: `scale(${scale})`, transformOrigin: "0 0", overflow: "hidden" };
  return (
    <div inert className="relative w-full overflow-hidden rounded-control-small border border-border-subtle" style={{ height }}>
      <div style={inner}>{children}</div>
    </div>
  );
}
