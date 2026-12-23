import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useState,
  type RefObject,
} from "react";
import {
  motion,
  AnimatePresence,
  useDragControls,
  type PanInfo,
} from "motion/react";

import { seconds, spring, useStillMotion } from "@/components/_shared/themed-motion";
import { slot } from "@/components/_shared/slot";
import { overlayStack } from "@/lib/overlay-stack";
import { Portal } from "@/lib/Portal";
import { cn } from "@/lib/utils";
import { useFocusTrap, useIsMobile, useScrollLock } from "@/hooks";
import { ModalFocusTrapContext, useModalSubViews } from "./ModalFocusTrapContext";

export interface ModalProps {
  /** 열림 상태. */
  open?: boolean;
  /** 열림 상태가 바뀌어야 할 때 새 상태로 호출한다. 닫기 버튼·ESC·백드롭·드래그는 `false`를 보낸다. */
  onOpenChange?: (open: boolean) => void;
  /** @deprecated `open`을 쓴다. 둘 다 주면 `open`이 우선한다. */
  isOpen?: boolean;
  /** 닫아야 할 때 호출한다. `onOpenChange`와 함께 주면 둘 다 호출한다. */
  onClose?: () => void;
  /** 머리글 제목이자 대화상자의 접근성 이름. */
  title?: string;
  /** 열릴 때 우선 포커스할 모달 내부 요소. 없거나 포커스할 수 없으면 기존 규칙을 따른다. */
  initialFocus?: RefObject<HTMLElement | null>;
  /** 설명할 요소의 id. 기본은 연결하지 않으며 서브뷰가 열린 동안에는 연결을 해제한다. */
  describedBy?: string;
  /** false면 ESC, 백드롭, 닫기 버튼과 바텀시트 드래그로 닫히지 않는다. @default true */
  dismissible?: boolean;
  /**
   * false면 Tab 가두기, 배경 포커스 복귀와 레이어·토스트 제거로 body에 유실된 포커스 복구를 끈다.
   * 초기 포커스와 닫힐 때의 복원 규칙은 유지한다 —
   * 닫는 시점에 포커스가 시트·부유 레이어 안이거나 body이면 열기 직전 요소로 복원하고,
   * 소비자가 배경의 다른 요소로 옮겨 둔 포커스는 그대로 둔다.
   * ModalSubView에도 같은 설정이 적용된다. @default true
   */
  trapFocus?: boolean;
  /** 닫힘 모션이 끝난 뒤 호출한다. open을 false로 바꾸지 않고 컴포넌트를 언마운트하면 호출되지 않는다. */
  onExitComplete?: () => void;
  /**
   * 데스크탑(sm+) 모달의 고정 폭(px). 지정하지 않으면 콘텐츠 폭에 fit (`sm:w-auto`).
   *
   * 모달은 너비를 애니메이션하지 않는 것이 정책이다(컴포넌트 설명 참고). 따라서 콘텐츠 폭이
   * 인터랙션으로 변할 수 있는 모달은 `widthPx`로 폭을 고정해 폭 변동에 따른 시각적 흔들림을 막는다.
   * 폭이 변하지 않는 단순 모달은 생략해 콘텐츠 폭에 맞춰도 된다.
   * 모바일은 무조건 w-full (이 값 무시).
   */
  widthPx?: number;
  /**
   * 푸터 영역. 지정하면 헤더-바디-푸터 3단 구조로 동작 — 푸터는 스크롤 영역 밖에 고정되고
   * children(=바디)만 자체 스크롤된다. 미지정이면 children 전체가 한 영역에서 스크롤(기본).
   */
  footer?: React.ReactNode;
  /**
   * 바디 스크롤 컨테이너 자체에 좌우 패딩을 부여해 스크롤바가 시트 가장자리가 아니라 안쪽에
   * 떠 있는 모양을 만든다. 이 옵션을 켜면 사용처 본문에서는 좌우 패딩을 제거하고 세로만 둘 것.
   */
  bodyPadded?: boolean;
  /**
   * 모달 바디 위에 우측에서 슬라이드 인 하는 서브뷰. ModalSubView 컴포넌트를 그대로 넘기면 된다.
   * 별도 wrapper(scroll-isolated)에 두어 본문 스크롤과 무관하게 viewport 100% 덮음.
   * subView가 있으면 시트 높이가 자동으로 viewport 기준으로 강제된다 (콘텐츠 따라 자라지 않음).
   */
  subView?: React.ReactNode;
  /**
   * 시트(카드) 루트에 병합되는 클래스. 인스턴스별로 배경·여백 등을 덮을 때 쓴다.
   * `cn`(tailwind-merge)으로 병합되어 같은 속성은 이 값이 이긴다. 백드롭에는 적용되지 않는다.
   * 폭은 `widthPx`로 고정하는 것이 정책이므로 너비 클래스 대신 `widthPx`를 우선 쓸 것.
   */
  className?: string;
  children: React.ReactNode;
}

/**
 * 데스크탑(`sm`+)에서는 중앙 정렬 모달, 모바일에서는 화면 하단에서 올라오는 bottom-sheet으로 동작.
 * 열리면 `initialFocus`를 우선하며, 미지정 시 기존 autoFocus 또는 첫 tabbable에 포커스한다.
 * 제목과 활성 닫기 버튼이 있으면 닫기 버튼이 첫 tabbable이다.
 * `initialFocus`는 열 때만 적용한다. 서브뷰와 함께 열린 경우 서브뷰를 닫으면
 * 기본 규칙에 따라 포커스하며, 제목과 활성 닫기 버튼이 있으면 닫기 버튼으로 간다.
 * 지정 대상으로 포커스를 옮길 때만 `canTrap()`을 확인해 이미 열린 상위 레이어의 포커스를 지킨다.
 *
 * - 모바일: 시트가 화면 하단에 붙고 상단 모서리만 둥글다. 핸들 바 표시.
 *   진입/퇴장 모션은 화면 밖에서 슬라이드 (`y: "100%" → 0 → "100%"`).
 * - 데스크탑: 중앙 카드. 살짝 위로 올라오면서 페이드 인/아웃.
 *
 * **높이 변화**: 콘텐츠 높이가 변하는 인터랙션(토글/조건부 영역)은 본문을 `<AnimatedHeight>`로
 * 감싸면 시트 높이가 부드럽게 이행된다. 미적용 시 instant jump.
 *
 * **너비는 고정한다**: 동적 너비 트랜지션은 데스크탑 중앙 정렬(`translateX(-50%)`)의 기준점과
 * 함께 움직여 한쪽으로 밀리는 부자연스러운 모션이 된다(framer-motion `layout`도 transform 정렬과
 * 충돌). 그래서 높이만 애니메이션하고 너비는 고정하는 것을 정책으로 한다. 콘텐츠 폭이 모드 전환
 * 등으로 변할 수 있으면 `widthPx`로 고정해 시트가 흔들리지 않게 할 것.
 *
 * **레이어드 오버레이**: ESC/백드롭은 `overlayStack`에서 자신이 top일 때만 반응한다.
 * ActionToast나 열린 ModalSubView가 위에 떠 있으면 자동으로 양보된다.
 * 모달 위에 또 모달을 쌓는 대신 ModalSubView(푸시 네비)나 ActionToast(재확인)로 푸는 것을 권장.
 *
 * **포커스 트랩**: `aria-controls`로 연결된 Floating UI 포털 또는 `data-focus-trap-layer`가
 * 붙은 포털만 부유 레이어로 인정한다. 연결을 알 수 없는 포털의 Tab은 모달로 돌아오므로
 * 해당 포털에 표식을 붙이거나 `trapFocus={false}`를 사용한다. 표식은 문서 전체에서 찾으므로
 * 현재 트랩에 편입할 포털에만 붙인다. `role="dialog"` + `aria-modal="true"`인 포털(서드파티
 * 다이얼로그 등)은 표식이 있어도 편입하지 않으므로 `trapFocus={false}`를 사용한다.
 * 가드 없는 부유 레이어(Popover·표식 포털)는 트리거 바로 뒤가 아니라 모달의
 * 모든 tabbable 뒤에 붙는다. 포털 DOM 위치와 무관하게 순환을 일정하게 하기 위해 트리거에서
 * Tab을 누르면 다음 필드로 가고, 패널은 한 바퀴의 마지막에 지난다. 열자마자 패널을 조작하려면
 * 패널 안으로 바로 포커스를 옮기는 컴포넌트나 Select·DatePicker처럼 floating-ui 포커스 관리가 있는 패널을 쓴다.
 * 액션 토스트가 top이면 트랩은 양보하며, 그동안에는 Tab이 모달 밖으로 나갈 수 있다
 * (`backdrop: false` 알림성 토스트 포함). Tab으로 모달 밖에 떨어진 포커스는 고리로 되돌리고,
 * 마우스로 옮긴 포커스는 건드리지 않는다.
 */
export function Modal({
  open,
  onOpenChange,
  isOpen: deprecatedOpen = false,
  onClose,
  title,
  initialFocus,
  describedBy,
  dismissible = true,
  trapFocus = true,
  onExitComplete,
  widthPx,
  footer,
  bodyPadded = false,
  subView,
  className,
  children,
}: ModalProps) {
  const isOpen = open ?? deprecatedOpen;
  const close = useCallback(() => {
    onClose?.();
    onOpenChange?.(false);
  }, [onClose, onOpenChange]);
  const isMobile = useIsMobile();

  const overlayId = useId();
  const titleId = useId();
  const dragControls = useDragControls();
  const prefersReducedMotion = useStillMotion();
  const [sheet, setSheet] = useState<HTMLDivElement | null>(null);
  const { context, isTop, hasOpenSubView } = useModalSubViews(
    isOpen,
    trapFocus,
    overlayId,
  );

  // 퇴장 모션으로 남은 시트가 브라우저의 기본 Tab 순서에 다시 들어가지 않게 한다.
  useLayoutEffect(() => {
    if (sheet) sheet.inert = !isOpen;
  }, [sheet, isOpen]);

  // 모바일 바텀시트 스와이프-다운 닫기. 100px 이상 끌거나 빠르게 튕기면 close.
  const handleDragEnd = (_: PointerEvent, info: PanInfo) => {
    if (dismissible && (info.offset.y > 100 || info.velocity.y > 500)) {
      close();
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    overlayStack.push(overlayId);
    return () => {
      overlayStack.pop(overlayId);
    };
  }, [isOpen, overlayId]);

  useScrollLock(isOpen);
  useFocusTrap(sheet, {
    enabled: isOpen,
    trapFocus,
    canTrap: isTop,
    initialFocus,
  });

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !dismissible) return;
      // 가장 위 오버레이만 처리. ActionToast가 떠 있으면 그게 top(priority)이라 자동으로 양보된다.
      if (!isTop()) return;
      close();
    };
    if (isOpen) window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, close, dismissible, isTop]);

  const content = (
    <Portal>
      {/* 백드롭 */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="modal-backdrop"
            {...slot("modal-backdrop")}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : seconds(0.2) }}
            onClick={() => {
              // 자신이 top일 때만 닫힘. ActionToast/SubView가 위에 있으면 그쪽이 백드롭을 받는다.
              if (!dismissible || !isTop()) return;
              close();
            }}
            className="fixed inset-0 z-overlay bg-bg-overlay"
          />
        )}
      </AnimatePresence>
      {/* 시트 — AnimatePresence의 직접 자식이 motion.div여야 exit 동작 */}
      <AnimatePresence onExitComplete={onExitComplete}>
        {isOpen && (
          <motion.div
            key="modal-sheet"
            {...slot("modal")}
            ref={setSheet}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            aria-describedby={hasOpenSubView ? undefined : describedBy}
            tabIndex={-1}
            initial={
              isMobile ? { y: "100%" } : { opacity: 0, y: 24, scale: 0.96 }
            }
            animate={isMobile ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }}
            // exit transition 명시 — 사용자가 드래그로 시트를 살짝 내린 상태에서 백드롭 클릭 시
            // spring이 현재 위치 기준으로 길어지는 문제를 짧은 tween으로 일정하게 맞춤.
            exit={
              isMobile
                ? {
                    y: "100%",
                    transition: {
                      duration: prefersReducedMotion ? 0 : seconds(0.2),
                      ease: [0.4, 0, 1, 1],
                    },
                  }
                : { opacity: 0, y: 24, scale: 0.96 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : isMobile
                  ? // damping을 임계감쇠 이상(>= 2*sqrt(stiffness) ≈ 35.8)으로 올려 오버슈트 제거.
                    // 기존 damping 30은 과소감쇠라 진입 시 시트가 목표(y:0)를 지나쳐 위로 들렸다
                    // 돌아오며 하단에 백드롭이 비쳤다. 38이면 오버슈트 없이 부드럽게 정착.
                    spring(38, 320)
                  : { duration: seconds(0.25), ease: [0.32, 0.72, 0, 1] }
            }
            // 모바일 한정 스와이프-다운 닫기. 데스크탑에선 translate -50%/-50% 정렬과 충돌하므로 비활성.
            drag={isMobile && dismissible ? "y" : false}
            dragListener={false}
            dragControls={dragControls}
            // 위로는 못 끌게(top 0), 아래로만 elastic. dragElastic의 top을 0으로 둬도 motion이
            // 미세 오버드래그를 허용하므로 아래 '하단 연장(pb + -bottom)'으로 틈을 원천 차단한다.
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={handleDragEnd}
            // 모바일 바텀시트 하단 틈 방지:
            // spring 진입 오버슈트(0을 지나쳐 위로 들림)나 위로 드래그 시 시트 하단과 화면 바닥
            // 사이에 백드롭이 비치는 현상을 막기 위해, 시트를 화면 바닥보다 32px 아래에서 시작(-bottom-8)하고
            // 같은 양만큼 하단 패딩(pb-8)을 줘 콘텐츠는 그대로 두면서 바닥 틈을 항상 메운다.
            className={cn(
              "fixed -bottom-8 left-0 right-0 z-overlay mx-auto flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-sheet bg-bg-surface text-fg-default pb-8 shadow-overlay outline-none sm:bottom-auto sm:left-1/2 sm:right-auto sm:top-1/2 sm:max-h-[90vh] sm:w-auto sm:min-w-[320px] sm:max-w-[90vw] sm:rounded-surface sm:pb-0",
              className,
            )}
            style={
              !isMobile
                ? {
                    translateX: "-50%",
                    translateY: "-50%",
                    ...(widthPx ? { width: widthPx } : {}),
                  }
                : undefined
            }
          >
            {/* 모바일 핸들 바 — 드래그-다운 닫기 트리거 */}
            <div
              className={cn(
                "flex justify-center pt-2 pb-1 cursor-grab touch-none active:cursor-grabbing sm:hidden",
                !dismissible && "pointer-events-none opacity-0",
              )}
              onPointerDown={(e) => {
                if (dismissible) dragControls.start(e);
              }}
            >
              <div {...slot("modal-handle")} className="h-1 w-10 rounded-full bg-bg-handle" />
            </div>

            {title && (
              <div {...slot("modal-header")} className="flex items-center justify-between px-4 py-3">
                <h3
                  {...slot("modal-title")}
                  id={titleId}
                  className="text-base font-semibold text-fg-default sm:text-lg"
                >
                  {title}
                </h3>
                <button
                  {...slot("modal-close")}
                  type="button"
                  onClick={close}
                  disabled={!dismissible}
                  className={cn(
                    "rounded-control-medium p-1 text-fg-muted hover:text-fg-default",
                    !dismissible && "pointer-events-none opacity-0",
                  )}
                  aria-label="닫기"
                >
                  <svg
                    data-icon="x"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            )}
            {/*
              바디 영역 — 통합 구조.
              wrapper(relative flex min-h-0 flex-1 flex-col overflow-hidden)
                ├ scroll layer(flex-1 overflow-y-auto overflow-x-hidden): 자연 흐름.
                └ subView(absolute inset-0): wrapper 기준이라 스크롤 위치 무관하게 viewport 전체 덮음.
            */}
            <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
              {/*
                transform-[translateZ(0)](GPU 레이어 강제) — 데스크탑 중앙정렬 translate
                transform 레이어 안에서 긴 스크롤 콘텐츠를 다수 리렌더하면 Chrome 합성 페인트
                버그로 본문이 통째로 하얗게 비는 현상(콘솔 에러 없음)을 막는다.
                Tailwind의 `transform-gpu` 유틸 대신 임의값을 쓰는 이유: v4 일부 버전에서
                transform-gpu를 다른 transform 유틸 없이 단독으로 쓰면 translateZ가 미정의
                변수 뒤로 밀려 transform이 none으로 폴백돼 레이어 격리가 무효가 된다. 임의값은
                translateZ(0)를 리터럴로 박아 버전·소비자 환경에 무관하게 항상 적용된다.
                단, transform은 새 containing block을 만든다 — 이 스크롤 영역 내부에 position:fixed
                자식을 두면 좌표 기준이 viewport가 아니라 이 div가 된다. floating류는 Portal로
                body에 띄울 것(이 라이브러리 기본 패턴).
              */}
              <div
                {...slot("modal-body")}
                className={cn(
                  "ui-scrollbar transform-[translateZ(0)] flex-1 overflow-y-auto overflow-x-hidden",
                  bodyPadded && "mx-1 sm:mx-4",
                )}
              >
                {children}
              </div>
              {subView}
            </div>
            {footer && <div {...slot("modal-footer")} className="shrink-0">{footer}</div>}
          </motion.div>
        )}
      </AnimatePresence>
    </Portal>
  );

  return (
    <ModalFocusTrapContext.Provider value={context}>
      {content}
    </ModalFocusTrapContext.Provider>
  );
}
