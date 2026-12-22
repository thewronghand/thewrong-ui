import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

export interface EmptyStateProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  /** 무엇이 없는지. 예: "등록된 상품이 없습니다". */
  title: ReactNode;
  /** 왜 비었는지, 무엇을 하면 되는지. */
  description?: ReactNode;
  /** 장식 아이콘이나 그림. */
  icon?: ReactNode;
  /** 다음 행동 버튼. */
  actions?: ReactNode;
  /** 카드·패널 안은 small. @default "medium" */
  size?: "small" | "medium";
}

/**
 * 보여 줄 것이 없는 자리를 채우는 안내. 첫 사용, 검색 결과 없음, 권한 없음에 쓴다.
 * 불러오는 중에는 `Skeleton`이나 `LoadingSpinner`를 쓴다.
 *
 * @example
 * ```tsx
 * <EmptyState icon={<Inbox />} title="받은 문의가 없습니다" actions={<Button>문의 양식 만들기</Button>} />
 * ```
 */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ title, description, icon, actions, size = "medium", className, ...props }, ref) => (
    <div
      {...slot("empty-state", { size })}
      {...props}
      ref={ref}
      className={cn(
        "flex w-full flex-col items-center justify-center text-center",
        size === "small" ? "gap-2 px-4 py-6" : "gap-3 px-6 py-12",
        className,
      )}
    >
      {icon && (
        <div
          {...slot("empty-state-icon")}
          aria-hidden="true"
          className={cn(
            "flex items-center justify-center rounded-circle bg-bg-subtle text-icon-secondary",
            size === "small" ? "size-10 [&>svg]:size-5" : "size-14 [&>svg]:size-7",
          )}
        >
          {icon}
        </div>
      )}
      <div className="flex max-w-md flex-col gap-1">
        <div {...slot("empty-state-title")} className={cn("font-semibold text-fg-default", size === "small" ? "text-sm" : "text-base")}>{title}</div>
        {description && <div {...slot("empty-state-description")} className="text-sm text-fg-muted">{description}</div>}
      </div>
      {actions && <div className="mt-1 flex flex-wrap justify-center gap-2">{actions}</div>}
    </div>
  ),
);

EmptyState.displayName = "EmptyState";
