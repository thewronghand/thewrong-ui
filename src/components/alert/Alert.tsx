import { CircleCheck, CircleX, Info, TriangleAlert, X } from "@/components/_shared/icons";
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { STATUS_TEXT_CLASS, STATUS_WEAK_CLASS, type StatusColor } from "@/components/_shared/status-color";
import { cn } from "@/lib/utils";
import type { CustomVariant } from "@/theme";
import { useMessages } from "@/locale/context";

export type AlertColor = "neutral" | "success" | "warning" | "error" | "info" | CustomVariant<"alert">;
type BuiltInColor = Exclude<StatusColor, "primary">;

const ICON: Record<BuiltInColor, typeof Info> = {
  neutral: Info,
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  error: CircleX,
};

export interface AlertProps extends Omit<ComponentPropsWithoutRef<"div">, "title" | "color"> {
  /** @default "info" */
  color?: AlertColor;
  /** 굵은 첫 줄. */
  title?: ReactNode;
  /** 본문. */
  children?: ReactNode;
  /** 기본 아이콘을 바꾼다. `null`이면 숨긴다. */
  icon?: ReactNode;
  /** 본문 아래 버튼들. */
  actions?: ReactNode;
  /** 지정하면 닫기 버튼을 보인다. 숨기는 일은 호출부가 한다. */
  onClose?: () => void;
  /** @default "Close" */
  closeLabel?: string;
}

/**
 * 페이지 안에 계속 남는 안내. 점검 공지, 폼 제출 실패, 권한 부족처럼 읽고 나서 행동해야 하는 내용에 쓴다.
 *
 * - 잠깐 알리고 사라지면 `Toast`, 잃는 것이 있는 확인은 `useConfirm`, 그 밖의 짧은 질문은 `ActionToast`, 입력칸 하나의 오류는 `FieldMessage`를 쓴다.
 * - `error`·`warning`은 `role="alert"`, 나머지는 `role="status"`다. 처음부터 화면에 있는 안내는 읽어 주지 않으며,
 *   나중에 나타날 때 읽는다. 읽을 필요가 없으면 `role="note"`로 바꾼다.
 *
 * @example
 * ```tsx
 * <Alert color="error" title="저장하지 못했습니다" actions={<Button size="small">다시 시도</Button>}>
 *   네트워크 연결을 확인해 주세요.
 * </Alert>
 * ```
 */
export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  ({ color = "info", title, children, icon, actions, onClose, closeLabel, className, ...props }, ref) => {
    const messages = useMessages();
    // 테마가 더한 색은 neutral 모양 위에 테마의 규칙을 얹는다.
    const look: BuiltInColor = color in ICON ? (color as BuiltInColor) : "neutral";
    const Icon = ICON[look];
    return (
      <div
        {...slot("alert", { color })}
        role={color === "error" || color === "warning" ? "alert" : "status"}
        {...props}
        ref={ref}
        className={cn("flex w-full gap-3 rounded-surface border px-4 py-3 text-sm", STATUS_WEAK_CLASS[look], className)}
      >
        {icon !== null && (
          <span {...slot("alert-icon")} aria-hidden="true" className={cn("flex h-5 shrink-0 items-center [&_svg]:size-4.5", STATUS_TEXT_CLASS[look])}>
            {icon ?? <Icon />}
          </span>
        )}
        <div className="min-w-0 flex-1 text-fg-default">
          {title && <div {...slot("alert-title")} className="font-semibold">{title}</div>}
          {children && <div {...slot("alert-body")} className={cn("wrap-break-word", Boolean(title) && "mt-0.5")}>{children}</div>}
          {actions && <div {...slot("alert-actions")} className="mt-3 flex flex-wrap gap-2">{actions}</div>}
        </div>
        {onClose && (
          <button
            {...slot("alert-close")}
            type="button"
            aria-label={closeLabel ?? messages.close}
            onClick={onClose}
            className="-m-1 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-control-mini text-fg-muted outline-none hover:text-fg-default focus-visible:ring-button focus-visible:ring-focus-primary"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>
    );
  },
);

Alert.displayName = "Alert";
