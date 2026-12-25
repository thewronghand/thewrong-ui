import { Minus, TrendingDown, TrendingUp } from "@/components/_shared/icons";
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { STATUS_TEXT_CLASS, type StatusColor } from "@/components/_shared/status-color";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

export type StatTrend = "up" | "down" | "flat";

const TREND: Record<StatTrend, { Icon: typeof Minus; message: "increased" | "decreased" | "unchanged"; color: StatusColor }> = {
  up: { Icon: TrendingUp, message: "increased", color: "success" },
  down: { Icon: TrendingDown, message: "decreased", color: "error" },
  flat: { Icon: Minus, message: "unchanged", color: "neutral" },
};

export interface StatProps extends ComponentPropsWithoutRef<"div"> {
  /** 지표 이름. */
  label: ReactNode;
  /** 값. 자릿수 구분 같은 형식은 호출부에서 맞춰 넘긴다. */
  value: ReactNode;
  /** 값 뒤 단위. */
  unit?: ReactNode;
  /** 변화량 글자. 예: "12%". */
  change?: ReactNode;
  /** 변화 방향. 화살표와 기본 색을 정한다. @default "flat" */
  trend?: StatTrend;
  /** 변화량의 색. 이탈률처럼 내려가야 좋은 지표는 직접 정한다. @default up은 success, down은 error */
  changeColor?: StatusColor;
  /** 비교 기준 같은 보조 설명. 예: "지난달 대비". */
  description?: ReactNode;
  /** 이름 옆 아이콘. */
  icon?: ReactNode;
  /** @default "medium" */
  size?: "small" | "medium" | "large";
}

const VALUE_CLASS = { small: "text-lg", medium: "text-2xl", large: "text-4xl" };

/**
 * 숫자 하나와 그 변화를 보이는 지표. 대시보드에서 `Card`나 `Grid`와 함께 쓴다.
 *
 * @example
 * ```tsx
 * <Stat label="이번 달 매출" value="1,284" unit="만원" change="12%" trend="up" description="지난달 대비" />
 * ```
 */
export const Stat = forwardRef<HTMLDivElement, StatProps>(
  (
    { label, value, unit, change, trend = "flat", changeColor, description, icon, size = "medium", className, ...props },
    ref,
  ) => {
    const messages = useMessages();
    const { Icon, message, color } = TREND[trend];
    return (
      <div {...slot("stat", { size })} {...props} ref={ref} className={cn("flex min-w-0 flex-col gap-1", className)}>
        <div {...slot("stat-label")} className="flex items-center gap-1.5 text-sm text-fg-muted [&_svg]:size-4">
          {icon && <span aria-hidden="true" className="flex shrink-0">{icon}</span>}
          <span className="truncate">{label}</span>
        </div>
        <div {...slot("stat-value")} className={cn("font-semibold text-fg-default tabular-nums", VALUE_CLASS[size])}>
          {value}
          {unit && <span className="ml-1 text-sm font-normal text-fg-muted">{unit}</span>}
        </div>
        {(change != null || description) && (
          <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-fg-subtle">
            {change != null && (
              <span
                {...slot("stat-change", { color: changeColor ?? color })}
                className={cn(
                  "inline-flex items-center gap-1 font-medium tabular-nums",
                  STATUS_TEXT_CLASS[changeColor ?? color],
                )}
              >
                <Icon aria-hidden="true" className="size-3.5" />
                {change}
                <span className="sr-only">{messages[message]}</span>
              </span>
            )}
            {description}
          </div>
        )}
      </div>
    );
  },
);

Stat.displayName = "Stat";
