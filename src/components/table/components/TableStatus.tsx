import { TriangleAlert } from "@/components/_shared/icons";
import { Button } from "@/components/button";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

interface TableStatusProps {
  emptyMessage: string;
  /** 있으면 빈 상태 대신 조회 실패를 알린다. */
  errorMessage?: string;
  onRetry?: () => void;
  className?: string;
}

/** 행이 없을 때 표 자리에 보이는 안내. "결과 없음"과 "조회 실패"를 구분한다. */
export function TableStatus({ emptyMessage, errorMessage, onRetry, className }: TableStatusProps) {
  const messages = useMessages();
  if (errorMessage === undefined)
    return (
      <div className={cn("flex h-full items-center justify-center p-8", className)}>
        <p className="text-fg-muted">{emptyMessage}</p>
      </div>
    );
  return (
    <div className={cn("flex h-full flex-col items-center justify-center gap-3 p-8 text-center", className)}>
      <TriangleAlert className="size-8 text-fg-danger" aria-hidden="true" />
      <p role="alert" className="text-fg-danger">{errorMessage}</p>
      {onRetry && (
        <Button size="mini" variant="secondary" onClick={onRetry}>
          {messages.retry}
        </Button>
      )}
    </div>
  );
}
