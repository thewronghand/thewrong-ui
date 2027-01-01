import { AnimatePresence, motion, useMotionValue, type MotionStyle, type TargetAndTransition, type Transition } from "motion/react";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode, type RefObject } from "react";

import { slot } from "@/components/_shared/slot";
import { Splash } from "@/components/_shared/splash";
import { fadeStyle, useThemedMotion, type ThemedMotion } from "@/components/_shared/themed-motion";
import { usePresence } from "@/components/_shared/use-presence";
import { WaitForCss } from "@/components/_shared/wait-for-css";
import { LoadingCover } from "@/components/loading-overlay/LoadingCover";
import { ModalFocusTrapContext, useModalSubViews } from "@/components/modal/ModalFocusTrapContext";
import { useBottomSheetDrag, useFocusTrap, useScrollLock } from "@/hooks";
import { overlayStack } from "@/lib/overlay-stack";
import { Portal } from "@/lib/Portal";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

/** `Modal`, `Drawer`, `BottomSheet`가 함께 받는 것. */
export interface OverlayProps {
  /** 열림 상태. */
  open?: boolean;
  /** 열림 상태가 바뀌어야 할 때 새 상태로 호출한다. 닫기 버튼·ESC·백드롭·드래그는 `false`를 보낸다. */
  onOpenChange?: (open: boolean) => void;
  /** 닫아야 할 때 호출한다. `onOpenChange`와 함께 주면 둘 다 호출한다. */
  onClose?: () => void;
  /** 머리글 제목이자 대화상자의 접근성 이름. 머리글 없이 쓰면 `aria-label`로 이름을 준다. */
  title?: string;
  /** 스크린리더가 읽는 대화상자의 이름. `title`과 함께 주면 이것을 읽는다. */
  "aria-label"?: string;
  /** 열릴 때 우선 포커스할 내부 요소. 없거나 포커스할 수 없으면 autoFocus 요소나 첫 tabbable에 포커스한다. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** 설명할 요소의 id. 기본은 연결하지 않으며 서브뷰가 열린 동안에는 연결을 해제한다. */
  describedBy?: string;
  /** false면 ESC, 백드롭, 닫기 버튼, 드래그로 닫히지 않는다. @default true */
  dismissible?: boolean;
  /**
   * false면 Tab 가두기, 배경 포커스 복귀와 레이어·토스트 제거로 body에 유실된 포커스 복구를 끈다.
   * 초기 포커스와 닫힐 때의 복원 규칙은 유지한다 —
   * 닫는 시점에 포커스가 패널·부유 레이어 안이거나 body이면 열기 직전 요소로 복원하고,
   * 소비자가 배경의 다른 요소로 옮겨 둔 포커스는 그대로 둔다.
   * ModalSubView에도 같은 설정이 적용된다. @default true
   */
  trapFocus?: boolean;
  /** 닫힘 모션이 끝난 뒤 호출한다. open을 false로 바꾸지 않고 컴포넌트를 언마운트하면 호출되지 않는다. */
  onExitComplete?: () => void;
  /**
   * 본문을 불러오는 중인지. 빈 폼을 그려 둔 채 `true`를 주면 본문만 덮고 조작을 막는다.
   * 머리글의 닫기 버튼과 `footer`는 그대로 쓸 수 있다. 덮는 규칙은 `LoadingOverlay`와 같다.
   * 끝나면 `initialFocus`나 덮이기 전에 포커스하던 본문의 요소로 포커스가 간다. 푸터는 본문이 아니다.
   * `initialFocus`는 빈 폼에도 있는 요소를 가리켜야 한다. 값이 온 뒤에야 나타나는 요소로는 가지 않는다.
   */
  loading?: boolean;
  /** 본문을 덮는 동안 보일 문구. 빈 문자열이면 스크린리더만 "Loading"으로 읽는다. @default "Loading" */
  loadingMessage?: string;
  /** 푸터 영역. 스크롤 영역 밖에 고정되고 본문만 스크롤된다. */
  footer?: ReactNode;
  /** 본문을 덮으며 오른쪽에서 들어오는 화면. `ModalSubView`를 넘긴다. 본문의 스크롤 위치와 상관없이 전체를 덮는다. */
  subView?: ReactNode;
  /**
   * 패널 루트에 병합되는 클래스. 인스턴스별로 배경·여백 등을 덮을 때 쓴다.
   * `cn`(tailwind-merge)으로 병합되어 같은 속성은 이 값이 이긴다. 백드롭에는 적용되지 않는다.
   */
  className?: string;
  children: ReactNode;
}

type SlotProps = ReturnType<typeof slot>;

/** 패널이 놓이는 자리와 움직임. 열고 닫는 규칙은 모양과 상관없이 `OverlaySurface`가 맡는다. */
export interface OverlayForm {
  slots: Record<"backdrop" | "root" | "header" | "title" | "close" | "body" | "footer", SlotProps>;
  /** 튀는 방울이 패널과 같은 자리를 잡는 클래스. */
  splash: Pick<ComponentProps<typeof Splash>, "of" | "className">;
  /** 있으면 위쪽에 손잡이를 그리고, 아래로 끌어 닫을 수 있다. */
  handle?: SlotProps;
  className: string;
  headerClassName?: string;
  bodyClassName: string;
  style?: (widthPx?: number) => MotionStyle;
  /** motion이 옮기는 모양의 닫혀 있을 때 자리. 여기서 들어오고 여기로 나간다. CSS로 움직이는 모양은 `SHOWN`을 적는다. */
  hidden: TargetAndTransition;
  /** 백드롭은 CSS `animation`의 시간과 곡선이다. `backdropExit`를 적지 않으면 나타날 때와 같은 시간에 사라진다. */
  transitions: (motion: ThemedMotion) => Record<"enter" | "exit", Transition> & { backdrop: string; backdropExit?: string };
}

export interface OverlaySurfaceProps extends OverlayProps {
  form: OverlayForm;
  widthPx?: number;
  /** 스크롤되는 본문에 더할 여백. */
  bodyClassName?: string;
}

/** 열렸을 때의 자리. 모든 모양의 값을 다 적어야, 열린 채로 모양이 바뀔 때 앞 모양의 값이 남지 않는다. */
export const SHOWN = { opacity: 1, scale: 1, x: 0, y: 0 };

/** 본문 안쪽 여백의 단계. */
export const OVERLAY_PADDING = { none: "", small: "p-3", medium: "p-4", large: "p-6" };

/** 대화상자의 이름. 둘 다 적으면 브라우저가 `aria-labelledby`를 먼저 읽어 앱이 준 이름이 묻히므로 하나만 적는다. */
const dialogName = (ariaLabel?: string, titleId?: string) => (ariaLabel ? { "aria-label": ariaLabel } : { "aria-labelledby": titleId || undefined });

/**
 * 백드롭 위에 뜨는 대화상자의 공통 동작 — 포커스, 스크롤 잠금, ESC와 백드롭, 서브뷰, 여닫는 순서.
 * 열려 있는 동안 `form`이 바뀌어도 내용은 다시 만들지 않으므로 입력하던 값이 남는다.
 */
export function OverlaySurface({
  form,
  open = false,
  onOpenChange,
  onClose,
  title,
  "aria-label": ariaLabel,
  initialFocus,
  describedBy,
  dismissible = true,
  trapFocus = true,
  onExitComplete,
  widthPx,
  loading,
  loadingMessage,
  footer,
  subView,
  bodyClassName,
  className,
  children,
}: OverlaySurfaceProps) {
  const messages = useMessages();
  const close = useCallback(() => {
    onClose?.();
    onOpenChange?.(false);
  }, [onClose, onOpenChange]);

  const overlayId = useId();
  const titleId = useId();
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const body = useRef<HTMLDivElement>(null);
  // `loading`을 `undefined`로 되돌려도 덮개가 남아 있어야 맡은 포커스를 돌려준다.
  const hasCover = useRef(false);
  if (loading !== undefined) hasCover.current = true;
  const { context, isTop, hasOpenSubView } = useModalSubViews(open, trapFocus, overlayId);
  const transitions = form.transitions(useThemedMotion());
  // 닫히는 동안에도 누름을 받아, 연달아 누른 것이 뒤의 화면에 닿지 않게 한다.
  const backdrop = usePresence(open, { isInert: false });
  const { sheetProps, handleProps } = useBottomSheetDrag({ onDismiss: close, disabled: !dismissible });

  // 손잡이로 끌린 거리. 여닫으며 지나는 자리는 끌린 것이 아니므로 한 번 끌기 시작한 뒤에만, 놓고 돌아갈 때까지 따라간다.
  const pull = useMotionValue("0px");
  const isPulled = useRef(false);
  useLayoutEffect(() => {
    if (open) return;
    isPulled.current = false;
    pull.set("0px");
  }, [open, pull]);

  useLayoutEffect(() => {
    panelRef.current = panel;
  }, [panel]);

  useEffect(() => {
    if (!open) return;
    overlayStack.push(overlayId);
    return () => overlayStack.pop(overlayId);
  }, [open, overlayId]);

  useScrollLock(open);
  useFocusTrap(panel, { enabled: open, trapFocus, canTrap: isTop, initialFocus });

  useEffect(() => {
    if (!open) return;
    const handleEsc = (event: KeyboardEvent) => {
      // 가장 위 오버레이만 처리한다. ActionToast가 떠 있으면 그쪽이 top이라 양보된다.
      if (event.key === "Escape" && dismissible && isTop()) close();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [open, close, dismissible, isTop]);

  return (
    <ModalFocusTrapContext.Provider value={context}>
      <Portal>
        {backdrop.isMounted && (
          <div
            {...form.slots.backdrop}
            ref={backdrop.ref}
            onClick={() => {
              // 자신이 top일 때만 닫힌다. ActionToast나 서브뷰가 위에 있으면 그쪽이 백드롭을 받는다.
              if (dismissible && isTop()) close();
            }}
            className="ui-motion-fade fixed inset-0 z-overlay bg-bg-overlay"
            style={fadeStyle(transitions.backdrop, transitions.backdropExit)}
          />
        )}
        <Splash {...form.splash} panel={panelRef} isShown={open && panel !== null} className={cn("fixed z-overlay", form.splash.className)} />
        <AnimatePresence onExitComplete={onExitComplete}>
          {open && (
            <WaitForCss key="panel" node={panel}>
              <motion.div
                {...form.slots.root}
                ref={setPanel}
                role="dialog"
                aria-modal="true"
                {...dialogName(ariaLabel, title && titleId)}
                aria-describedby={hasOpenSubView ? undefined : describedBy}
                tabIndex={-1}
                initial={form.hidden}
                animate={SHOWN}
                // 따로 적지 않으면 끌어 내린 자리에서 닫을 때 스프링이 길어진다.
                exit={{ ...form.hidden, transition: transitions.exit }}
                transition={transitions.enter}
                {...(form.handle ? sheetProps : { drag: false as const })}
                onDragStart={() => {
                  isPulled.current = true;
                }}
                onUpdate={({ y }) => {
                  if (isPulled.current) pull.set(`${Math.max(0, Number(y))}px`);
                }}
                className={cn("fixed z-overlay flex flex-col overflow-hidden bg-bg-surface text-fg-default outline-none", form.className, className)}
                style={{ ...form.style?.(widthPx), ...(form.handle && { "--sheet-pull": pull }) }}
              >
                {form.handle && (
                  <div
                    {...handleProps}
                    className={cn("flex shrink-0 justify-center pt-2 pb-1", handleProps.className, !dismissible && "pointer-events-none opacity-0")}
                  >
                    <div {...form.handle} className="h-1 w-10 rounded-full bg-bg-handle" />
                  </div>
                )}
                {title && (
                  <div {...form.slots.header} className={cn("flex shrink-0 items-center justify-between px-4 py-3", form.headerClassName)}>
                    <h3 {...form.slots.title} id={titleId} className="text-base font-semibold text-fg-default sm:text-lg">
                      {title}
                    </h3>
                    <button
                      {...form.slots.close}
                      type="button"
                      onClick={close}
                      disabled={!dismissible}
                      className={cn("rounded-control-medium p-1 text-fg-muted hover:text-fg-default", !dismissible && "pointer-events-none opacity-0")}
                      aria-label={messages.close}
                    >
                      <svg data-icon="x" className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                )}
                {/* 서브뷰는 스크롤 영역이 아니라 이 상자를 기준으로 덮는다. */}
                <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
                  {/*
                    transform-[translateZ(0)]: 가운데 정렬한 transform 안에서 긴 내용을 자주 다시 그리면 Chrome이 본문을
                    하얗게 비우는 버그를 막는다. Tailwind v4의 transform-gpu는 단독으로 쓰면 none이 될 수 있어 값을 직접 적는다.
                    이 안의 position: fixed는 화면이 아니라 이 상자가 기준이다. 떠 있는 것은 Portal로 띄운다.
                  */}
                  <div ref={body} {...form.slots.body} className={cn("ui-scrollbar transform-[translateZ(0)] flex-1 overflow-y-auto", form.bodyClassName, bodyClassName)}>
                    {children}
                  </div>
                  {/* 스크롤 영역 밖에 두어 본문이 길어도 스피너가 보이는 영역의 가운데에 놓인다. */}
                  {hasCover.current && <LoadingCover loading={loading ?? false} message={loadingMessage} content={body} initialFocus={initialFocus} />}
                  {subView}
                </div>
                {footer && <div {...form.slots.footer} className="shrink-0">{footer}</div>}
              </motion.div>
            </WaitForCss>
          )}
        </AnimatePresence>
      </Portal>
    </ModalFocusTrapContext.Provider>
  );
}
