import { CircleCheck, CircleX, Info, Loader2 } from "@/components/_shared/icons";
import { useRef } from "react";
import { Toaster, resolveValue, toast, type Toast } from "react-hot-toast";

import { slot } from "@/components/_shared/slot";
import { Splash } from "@/components/_shared/splash";
import { useIsMobile } from "@/hooks";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

export interface ToastProviderProps {
  children?: React.ReactNode;
}

const TYPE_ICON = { success: CircleCheck, error: CircleX, loading: Loader2, blank: Info };
const TYPE_ICON_CLASS = {
  success: "text-toast-tone-success",
  error: "text-toast-tone-danger",
  loading: "animate-spin text-fg-toast",
  blank: "text-toast-tone-info",
};

interface ToastCardProps {
  toast: Toast;
  isMobile: boolean;
}

function ToastCard({ toast: item, isMobile }: ToastCardProps) {
  const messages = useMessages();
  const panelRef = useRef<HTMLDivElement>(null);
  const iconSizeClass = isMobile ? "w-4 h-4" : "w-4.5 h-4.5";
  // 직접 그리는 토스트는 여기로 오지 않는다. 타입에만 남아 있다.
  const type = item.type === "custom" ? "blank" : item.type;
  const Icon = TYPE_ICON[type];
  return (
    <>
      <Splash of="toast" side={isMobile ? "top" : "bottom"} type={type} panel={panelRef} isShown={item.visible && Boolean(item.height)} className="absolute -z-10" />
      <div
        ref={panelRef}
        {...slot("toast", { type, closing: !item.visible })}
        className={cn(
          "pointer-events-auto flex w-[min(680px,calc(100vw-32px))] items-center rounded-toast bg-bg-toast leading-[1.3] font-medium text-fg-toast shadow-[0_3px_10px_rgba(0,0,0,0.1),0_3px_3px_rgba(0,0,0,0.05)] will-change-transform",
          isMobile ? "px-3 py-3 text-[12px]" : "px-3 py-3.5 text-[14px]",
          // 높이를 재기 전에는 쌓일 자리를 모른다.
          item.height ? "ui-toast" : "opacity-0",
          item.className,
        )}
        style={item.style}
      >
        <div className="flex items-center justify-center gap-2 flex-1 min-w-0">
          <Icon
            {...slot("toast-icon", { type })}
            className={cn("shrink-0", iconSizeClass, TYPE_ICON_CLASS[type])}
            strokeWidth={2}
          />
          <span
            {...slot("toast-message", { type })}
            className={cn(
              isMobile ? "text-xs" : "text-sm",
              "text-fg-toast whitespace-pre-line min-w-0 break-keep wrap-break-word",
            )}
          >
            <div {...item.ariaProps} className="mx-2.5 my-1 flex flex-auto justify-center whitespace-pre-line">
              {resolveValue(item.message, item)}
            </div>
          </span>
        </div>
        {item.type !== "loading" && (
          <button
            {...slot("toast-close")}
            type="button"
            onClick={() => toast.dismiss(item.id)}
            className="ml-2 shrink-0 text-fg-toast-muted hover:text-fg-toast-hover transition-colors cursor-pointer"
            aria-label={messages.close}
          >
            <CircleX
              className={iconSizeClass}
              fill="currentColor"
              stroke="var(--color-bg-toast)"
              strokeWidth={2}
            />
          </button>
        )}
      </div>
    </>
  );
}

/**
 * ToastProvider — 토스트 디자인이 적용된 react-hot-toast Toaster 래퍼.
 *
 * 앱 루트(또는 Storybook preview)에 한 번 마운트하면, 이후 `toast.success()` / `toast.error()` /
 * `toast.loading()` / `toast()`(blank=info) 호출이 이 디자인으로 렌더된다.
 * ActionToast(`showActionToast`)도 같은 Toaster를 공유한다.
 *
 * - 데스크탑: bottom-center / 모바일: top-center (safe-area-inset-top 반영)
 * - 다크 그레이 배경 + lucide 아이콘 + 닫기 버튼
 * - 쌓임: 컨테이너가 `z-toast`(150)라 모달(50)·부유 패널(100) 위에 뜬다. 그래서 토스트 내용에
 *   Select·Popover·Tooltip 같은 부유 패널을 넣으면 패널이 토스트 아래로 깔린다 — 넣지 않는다.
 *   react-hot-toast의 `<Toaster />`를 직접 마운트하면 이 계층이 적용되지 않는다(기본 9999).
 *
 * @example
 * ```tsx
 * // 앱 루트
 * <ToastProvider>
 *   <App />
 * </ToastProvider>
 *
 * // 어디서든
 * import toast from "react-hot-toast";
 * toast.success("저장됐어요");
 * ```
 */
export function ToastProvider({ children }: ToastProviderProps) {
  const isMobile = useIsMobile();
  const position = isMobile ? "top-center" : "bottom-center";

  return (
    <>
      {children}
      <Toaster
        position={position}
        containerStyle={{
          zIndex: "var(--z-toast)",
          ...(isMobile ? { top: "calc(16px + env(safe-area-inset-top))" } : {}),
        }}
        containerClassName="ui-toaster"
        toastOptions={{ duration: 3000 }}
      >
        {(t) => <ToastCard toast={t} isMobile={isMobile} />}
      </Toaster>
    </>
  );
}
