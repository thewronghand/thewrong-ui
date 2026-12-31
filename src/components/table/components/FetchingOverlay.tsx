import { LoadingSpinner } from "@/components/loading-spinner";
import { cn } from "@/lib/utils";

interface FetchingOverlayProps {
  isFetching: boolean;
  /** 위에서 비워 둘 높이(px). 헤더의 필터를 고치는 동안 입력이 흐려지지 않게 한다. */
  top?: number;
}

/** 다시 불러오는 동안 기존 행을 흐리게 덮는다. 나타나고 사라지는 움직임이 있어 늘 그려 둔다. */
export function FetchingOverlay({ isFetching, top }: FetchingOverlayProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-bg-surface/60 backdrop-blur-[2px] transition-opacity duration-(--duration-fast)",
        isFetching ? "opacity-100" : "opacity-0",
      )}
      style={{ top }}
      {...(isFetching ? { role: "status", "aria-live": "polite" } : { "aria-hidden": true })}
    >
      <LoadingSpinner message="" className="min-h-0" />
    </div>
  );
}
