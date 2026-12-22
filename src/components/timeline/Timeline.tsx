import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { STATUS_FILL_CLASS, STATUS_WEAK_CLASS, type StatusColor } from "@/components/_shared/status-color";
import { cn } from "@/lib/utils";

export interface TimelineItem {
  /** React key. 생략하면 순서를 쓴다. */
  key?: string;
  title: ReactNode;
  /** 시각 글자. */
  time?: ReactNode;
  description?: ReactNode;
  /** 점 대신 보일 아이콘. */
  icon?: ReactNode;
  /** @default "neutral" */
  color?: StatusColor;
}

export interface TimelineProps extends Omit<ComponentPropsWithoutRef<"ol">, "children"> {
  /** 보일 순서대로 넘긴다. */
  items: readonly TimelineItem[];
}

/**
 * 일어난 일을 시간순으로 잇는 기록. 처리 이력·배송 추적·변경 내역에 쓴다.
 * 사용자가 밟아 나가는 단계는 `Stepper`를 쓴다.
 *
 * @example
 * ```tsx
 * <Timeline items={[{ title: "결제 완료", time: "14:02", color: "success" }, { title: "주문 접수", time: "14:00" }]} />
 * ```
 */
export const Timeline = forwardRef<HTMLOListElement, TimelineProps>(
  ({ items, className, ...props }, ref) => (
    <ol {...slot("timeline")} {...props} ref={ref} className={cn("flex flex-col", className)}>
      {items.map((item, index) => {
        const color = item.color ?? "neutral";
        const isLast = index === items.length - 1;
        return (
          <li key={item.key ?? index} {...slot("timeline-item")} className="flex gap-3">
            <div aria-hidden="true" className="flex w-6 shrink-0 flex-col items-center">
              {item.icon ? (
                <span
                  {...slot("timeline-marker", { color, icon: true })}
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-circle border [&_svg]:size-3.5",
                    STATUS_WEAK_CLASS[color],
                  )}
                >
                  {item.icon}
                </span>
              ) : (
                <span className="flex size-6 shrink-0 items-center justify-center">
                  <span {...slot("timeline-marker", { color, icon: false })} className={cn("size-2.5 rounded-circle", STATUS_FILL_CLASS[color])} />
                </span>
              )}
              {!isLast && <span className="w-px flex-1 bg-border-default" />}
            </div>
            <div className={cn("min-w-0 flex-1 pt-0.5", !isLast && "pb-5")}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-sm font-medium text-fg-default">{item.title}</span>
                {item.time && <span className="text-xs text-fg-subtle tabular-nums">{item.time}</span>}
              </div>
              {item.description && <div className="mt-1 text-sm text-fg-muted">{item.description}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  ),
);

Timeline.displayName = "Timeline";
