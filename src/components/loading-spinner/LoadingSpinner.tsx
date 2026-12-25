import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

/** `sm`·`md`·`lg`는 이전 이름이다. 새 코드는 `small`·`medium`·`large`를 쓴다. */
export type SpinnerSize = "small" | "medium" | "large" | "sm" | "md" | "lg";

export interface LoadingSpinnerProps {
  /** 스피너 아래 문구. 빈 문자열이면 그리지 않는다. @default "Loading…" */
  message?: string;
  /** 스피너 크기. @default "medium" */
  size?: SpinnerSize;
  /** 바깥 요소에 병합하는 클래스. */
  className?: string;
}

const sizeClasses: Record<SpinnerSize, string> = {
  small: "h-4 w-4",
  medium: "h-6 w-6",
  large: "h-8 w-8",
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-8 w-8",
};

/** 이전 줄임말을 지금 이름으로 맞춘다. */
const SIZE_NAME = { small: "small", medium: "medium", large: "large", sm: "small", md: "medium", lg: "large" } as const;

/** 스피너 아이콘만 그린다. */
export function Spinner({ size = "medium" }: { size?: SpinnerSize }) {
  return (
    <svg
      data-icon="loader"
      {...slot("spinner", { size: SIZE_NAME[size] })}
      className={cn("animate-spin text-primary-fg", sizeClasses[size])}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

/**
 * 영역 중앙에 스피너 + 메시지를 표시하는 로딩 표시. 데이터 페칭 중 컨테이너에 채워 쓴다.
 * 텍스트 줄 안에 인라인으로 넣을 작은 스피너는 `InlineSpinner`, 스피너 단독은 `Spinner`.
 *
 * @example
 * ```tsx
 * {isLoading ? <LoadingSpinner /> : <Table ... />}
 * <LoadingSpinner message="정산 내역을 불러오는 중이에요..." size="large" />
 * ```
 */
export function LoadingSpinner({
  message: givenMessage,
  size = "medium",
  className = "",
}: LoadingSpinnerProps) {
  const messages = useMessages();
  const message = givenMessage ?? messages.loadingData;
  return (
    <div
      {...slot("loading-spinner")}
      className={cn("flex items-center justify-center h-full min-h-[200px]", className)}
    >
      <div className="flex flex-col items-center gap-2">
        <Spinner size={size} />
        {message && (
          <span className="text-sm text-fg-muted">
            {message}
          </span>
        )}
      </div>
    </div>
  );
}

/** 인라인(작은) 스피너 — 리스트 하단 더보기 로딩 등. */
export function InlineSpinner({ size = "small" }: { size?: SpinnerSize }) {
  return (
    <div className="flex items-center justify-center py-3">
      <Spinner size={size} />
    </div>
  );
}
