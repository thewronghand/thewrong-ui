import { Menu as MenuIcon, X } from "@/components/_shared/icons";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { useControllable } from "@/components/_shared/use-controllable";
import { useDialogLayer } from "@/components/_shared/use-dialog-layer";
import { usePresence } from "@/components/_shared/use-presence";
import { IconButton } from "@/components/icon-button";
import { Portal } from "@/lib/Portal";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

export interface AppShellProps {
  /** 위쪽 막대의 내용. 모바일에서는 왼쪽에 메뉴 버튼이 붙는다. */
  header?: ReactNode;
  /** 왼쪽 내비게이션. 보통 `SideNav`. 768px 미만에서는 메뉴 버튼으로 여는 패널이 된다. */
  sidebar?: ReactNode;
  /** 본문. `<main>` 안에 그린다. */
  children: ReactNode;
  /** 본문 아래. */
  footer?: ReactNode;
  /** 옆 메뉴 폭(px). @default 240 */
  sidebarWidth?: number;
  /** 모바일 메뉴 열림(제어). */
  open?: boolean;
  /** @default false */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 모바일 메뉴 패널과 여는 버튼의 이름. @default "Menu" */
  navigationLabel?: string;
  /** 바깥 틀에 병합하는 클래스. */
  className?: string;
  /** 본문(`<main>`)에 병합하는 클래스. 기본 안쪽 여백을 바꿀 때 쓴다. */
  mainClassName?: string;
}

/**
 * 헤더·옆 메뉴·본문으로 이루어진 앱의 껍데기.
 *
 * - 헤더와 옆 메뉴는 고정되고 페이지가 스크롤된다.
 * - 첫 Tab은 "본문 바로가기" 링크다.
 * - 모바일 메뉴 안의 링크를 누르면 패널이 닫힌다. 버튼으로 이동하는 메뉴는 `open`과 `onOpenChange`로 직접 닫는다.
 * - 화면에 한 번만 쓴다. `<main>`과 `<header>`를 그리므로 안에 다시 두지 않는다.
 *
 * @example
 * ```tsx
 * <AppShell header={<Heading level={1} size="small">관리자</Heading>} sidebar={<SideNav aria-label="주 메뉴" sections={sections} />}>
 *   <Outlet />
 * </AppShell>
 * ```
 */
export function AppShell({
  header,
  sidebar,
  children,
  footer,
  sidebarWidth = 240,
  open,
  defaultOpen = false,
  onOpenChange,
  navigationLabel: givenNavigationLabel,
  className,
  mainClassName,
}: AppShellProps) {
  const messages = useMessages();
  const navigationLabel = givenNavigationLabel ?? messages.menu;
  const [isOpen, setIsOpen] = useControllable(open, defaultOpen, onOpenChange);
  const [sheet, setSheet] = useState<HTMLDivElement | null>(null);
  const isNavOpen = isOpen && Boolean(sidebar);
  useDialogLayer(sheet, isNavOpen, () => setIsOpen(false));

  // 열어 둔 채 창을 넓히면 옆 메뉴가 제자리에 나타나므로 패널을 닫는다.
  useEffect(() => {
    if (!isNavOpen) return;
    const query = window.matchMedia("(min-width: 768px)");
    const close = () => {
      if (query.matches) setIsOpen(false);
    };
    close();
    query.addEventListener("change", close);
    return () => query.removeEventListener("change", close);
  }, [isNavOpen, setIsOpen]);

  const { isMounted, ref: presenceRef } = usePresence(isNavOpen);
  const backdrop = usePresence(isNavOpen, { isInert: false });
  const sheetRef = useCallback(
    (node: HTMLDivElement | null) => {
      setSheet(node);
      presenceRef(node);
    },
    [presenceRef],
  );
  const hasHeader = Boolean(header || sidebar);

  return (
    <div {...slot("app-shell")} className={cn("flex min-h-dvh flex-col bg-bg-page text-fg-default", className)}>
      <a
        href="#app-shell-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-toast focus:rounded-control-medium focus:bg-bg-surface focus:px-4 focus:py-2 focus:text-sm focus:shadow-overlay focus:ring-button focus:ring-focus-primary focus:outline-none"
      >
        {messages.skipToContent}
      </a>
      {hasHeader && (
        <header
          {...slot("app-shell-header")}
          className={cn(
            "sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border-subtle bg-bg-surface px-4",
            !header && "md:hidden",
          )}
        >
          {sidebar && (
            <IconButton
              aria-label={messages.openItem(navigationLabel)}
              aria-haspopup="dialog"
              aria-expanded={isNavOpen}
              size="small"
              className="-ml-2 md:hidden"
              onClick={() => setIsOpen(true)}
            >
              <MenuIcon />
            </IconButton>
          )}
          <div className="min-w-0 flex-1">{header}</div>
        </header>
      )}
      <div className="flex min-w-0 flex-1">
        {sidebar && !isNavOpen && (
          <aside
            {...slot("app-shell-sidebar")}
            style={{ width: sidebarWidth }}
            className={cn(
              "ui-scrollbar sticky hidden shrink-0 self-start overflow-y-auto border-r border-border-subtle bg-bg-surface p-3 md:block",
              header ? "top-14 h-[calc(100dvh-3.5rem)]" : "top-0 h-dvh",
            )}
          >
            {sidebar}
          </aside>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <main {...slot("app-shell-main")} id="app-shell-main" tabIndex={-1} className={cn("min-w-0 flex-1 p-4 outline-none md:p-6", mainClassName)}>
            {children}
          </main>
          {footer && (
            <footer {...slot("app-shell-footer")} className="border-t border-border-subtle px-4 py-3 text-sm text-fg-muted md:px-6">{footer}</footer>
          )}
        </div>
      </div>
      {(backdrop.isMounted || isMounted) && (
        <Portal>
          {backdrop.isMounted && (
            <div {...slot("app-shell-backdrop")} ref={backdrop.ref} aria-hidden="true" onClick={() => setIsOpen(false)} className="ui-motion-fade fixed inset-0 z-overlay bg-bg-overlay" />
          )}
          {isMounted && (
            <div
              {...slot("app-shell-navigation")}
              ref={sheetRef}
              role="dialog"
              aria-modal="true"
              aria-label={navigationLabel}
              tabIndex={-1}
              onClick={(event) => {
                if ((event.target as Element).closest("a[href]")) setIsOpen(false);
              }}
              className="ui-motion-slide fixed inset-y-0 left-0 z-overlay flex w-72 max-w-[85vw] flex-col bg-bg-surface text-fg-default shadow-overlay outline-none"
            >
              <div className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle pr-2 pl-4">
                <span className="font-semibold">{navigationLabel}</span>
                <IconButton aria-label={messages.close} size="small" onClick={() => setIsOpen(false)}>
                  <X />
                </IconButton>
              </div>
              <div className="ui-scrollbar min-h-0 flex-1 overflow-y-auto p-3">{sidebar}</div>
            </div>
          )}
        </Portal>
      )}
    </div>
  );
}
