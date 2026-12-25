import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { CircleCheck, CircleX, Info, TriangleAlert } from "@/components/_shared/icons";
import { slot } from "@/components/_shared/slot";
import { STATUS_TEXT_CLASS, type StatusColor } from "@/components/_shared/status-color";
import { Spinner } from "@/components/loading-spinner";
import { cn } from "@/lib/utils";

const ICON = { success: CircleCheck, warning: TriangleAlert, error: CircleX, info: Info };

export interface StatusTextProps extends Omit<ComponentPropsWithoutRef<"div">, "color"> {
  /** 상태의 뜻. `neutral`은 아이콘 없는 흐린 글자다. @default "neutral" */
  color?: Exclude<StatusColor, "primary">;
  /** mini 12px, small 14px. @default "small" */
  size?: "mini" | "small";
  /** 진행 중임을 도는 표시로 알린다. 그동안 `color`와 `icon`은 쓰지 않고 `neutral`로 그린다. @default false */
  loading?: boolean;
  /** 기본 아이콘을 바꾼다. `null`이면 숨긴다. `terminal` 테마에서는 `[ OK ]` 같은 글자가 아이콘을 대신하며 `null`이어도 남는다. */
  icon?: ReactNode;
  /** 상태를 알리는 짧은 글. 비우면 자리만 남고 아무것도 보이지 않는다. */
  children?: ReactNode;
}

/**
 * 방금 한 일의 결과나 진행을 알리는 한 줄. "저장됨", "연결 끊김", "목록을 불러오는 중…" 같은 글에 쓴다.
 *
 * - **지우지 말고 비운다.** 알릴 것이 없으면 `children`만 비운다. 스크린리더는 이미 있던 자리의 글이 바뀔 때 가장 잘 읽는다.
 * - `error`와 `warning`은 하던 말을 끊고 바로 읽고(`role="alert"`), 나머지는 기다렸다 읽는다(`role="status"`).
 * - 숫자처럼 계속 바뀌는 글에는 `role="none"`을 준다. 바뀔 때마다 읽으면 다른 것을 들을 수 없다.
 * - 좁은 자리에서 한 줄을 지키려면 안에 `TruncatedText`를 넣는다. 그러지 않으면 줄을 바꾼다.
 *   표의 셀과 `List` 안에서는 줄이 바뀌지 않고 잘리므로 꼭 넣는다.
 *
 * @example
 * ```tsx
 * <StatusText color="success">저장됨</StatusText>
 * <StatusText loading={isSaving} color="error">{isSaving ? "저장하는 중…" : errorMessage}</StatusText>
 * ```
 */
export const StatusText = forwardRef<HTMLDivElement, StatusTextProps>(
  ({ color = "neutral", size = "small", loading = false, icon, children, className, ...props }, ref) => {
    const isEmpty = children === null || children === undefined || typeof children === "boolean" || children === "";
    const look = loading ? "neutral" : color;
    const Icon = look === "neutral" ? null : ICON[look];
    const mark = loading ? <Spinner size="small" /> : icon === undefined ? Icon && <Icon /> : icon;
    return (
      <div
        {...slot("status-text", { color: look, size })}
        role={look === "error" || look === "warning" ? "alert" : "status"}
        {...props}
        ref={ref}
        className={cn(
          "flex min-w-0 items-start gap-1.5",
          size === "mini" ? "text-xs" : "text-sm",
          look === "neutral" ? "text-fg-muted" : STATUS_TEXT_CLASS[look],
          className,
        )}
      >
        {!isEmpty && (
          <>
            {mark && (
              // 상태가 바뀌면 새 아이콘이 튀어나온다.
              <span
                key={loading ? "busy" : look}
                {...slot("status-text-icon", { color: look })}
                aria-hidden="true"
                className={cn("ui-motion-pop flex h-lh shrink-0 items-center", size === "mini" ? "[&_svg]:size-3.5" : "[&_svg]:size-4")}
              >
                {mark}
              </span>
            )}
            {/* 테마가 앞에 붙이는 글자는 바깥에 놓인다. 안에 TruncatedText가 있어도 한 줄을 지킨다. */}
            <span {...slot("status-text-message", { color: look })} className="flex min-w-0 flex-1">
              <span className="min-w-0 flex-1 wrap-break-word break-keep">{children}</span>
            </span>
          </>
        )}
      </div>
    );
  },
);

StatusText.displayName = "StatusText";
