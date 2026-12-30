import { fadeStyle, useThemedMotion } from "@/components/_shared/themed-motion";
import { WaitForCss } from "@/components/_shared/wait-for-css";
import { ArrowLeft } from "@/components/_shared/icons";
import { motion, AnimatePresence } from "motion/react";
import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";

import { slot } from "@/components/_shared/slot";
import { useFocusTrap } from "@/hooks";
import { overlayStack } from "@/lib/overlay-stack";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";
import { ModalFocusTrapContext } from "./ModalFocusTrapContext";

export interface ModalSubViewProps {
  /** 열림 상태. */
  open: boolean;
  /** 뒤로가기 버튼이나 ESC로 닫아야 할 때 `false`로 호출한다. */
  onOpenChange?: (open: boolean) => void;
  /** 뒤로가기 버튼이나 ESC를 누르면 호출한다. `onOpenChange`와 함께 주면 둘 다 호출한다. */
  onBack?: () => void;
  /** 서브뷰 머리글 제목. */
  title?: ReactNode;
  /** 헤더 우측에 추가 액션. 예: 새로고침 버튼. */
  headerRight?: ReactNode;
  /**
   * 바디 스크롤 컨테이너에 좌우 margin(mx-4)을 부여해 스크롤바가 시트 가장자리가 아닌 안쪽에
   * 떠 있는 모양을 만든다. 본 Modal의 bodyPadded와 동일 정책. 디폴트 true.
   * 본문이 카드/테이블처럼 가장자리까지 가야 하면 false로 끄고 호출부가 padding 책임.
   */
  bodyPadded?: boolean;
  /**
   * children을 px-4 py-5 wrapper로 자동 감싼다 (StandardModal과 동일 정책).
   * 호출부가 자체 padding을 가지면 false로 끌 것. 디폴트 true.
   */
  contentPadded?: boolean;
  /**
   * 표시 방식.
   * - "full" (기본): 부모 시트를 통째로 덮으며 우측에서 슬라이드 인.
   * - "drawer": 백드롭 + 우측 일부 영역만 차지하는 사이드 드로어. 부모 본문이 백드롭 뒤로 흐릿하게
   *   보이며 드로어는 우측에서 슬라이드 인.
   */
  variant?: "full" | "drawer";
  children: ReactNode;
}

/**
 * 모달 본문 위에 우측에서 슬라이드 인 하는 서브뷰.
 *
 * 부모(`Modal`, `Drawer`, `BottomSheet`)의 본문 영역을 `absolute inset-0`로 덮어 한 번에 한 화면만
 * 보이게 한다. 시트 위에 시트를 겹치는 어색함 없이 자연스러운 푸시 네비.
 * (레이어드 모달 회피)
 *
 * 부모의 `subView`에 넘긴다. 본문의 스크롤 위치와 상관없이 본문 전체를 덮는다.
 *
 * **높이 정책 — 서브뷰 콘텐츠 ≤ 부모 모달 콘텐츠**: 서브뷰는 부모 시트 영역을 `absolute inset-0`로
 * 덮으므로 부모 시트의 높이를 그대로 물려받는다. 모달 너비를 애니메이션하지 않는 것과 같은 이유로
 * 시트 높이도 서브뷰 진입 때마다 출렁이게 하지 않는다. 따라서 **서브뷰 콘텐츠 높이는 부모 모달
 * 본문 높이와 같거나 작게** 설계하는 것을 권장한다. "작은 모달인데 서브뷰에만 아주 긴 내용"이
 * 들어가면 서브뷰 안에서만 스크롤이 생겨 부모와 높이가 어긋나 보인다. 긴 목록은 부모 모달 자체를
 * 그만큼 키우거나(`widthPx`/콘텐츠 양 조정), 별도 페이지/Drawer로 분리할 것.
 *
 * **포커스**: 열리면 뒤로 가기 버튼에 포커스하고 닫히면 연 요소로 돌아간다. 열린 동안 Tab은
 * 서브뷰와, 서브뷰가 덮지 않은 부모 시트 영역(헤더·footer 등)을 DOM 순서로 돈다. 덮인 본문으로는
 * 가지 않는다 — 화면에 보이고 마우스로 누를 수 있는 요소는 키보드로도 닿아야 하기 때문이다.
 * 부모와 서브뷰가 같은 커밋에서 함께 열리는 경우도 지원한다.
 *
 * **ESC 동작**: SubView가 열려있는 동안 ESC는 SubView의 `onOpenChange(false)`와 `onBack`을 부르고 모달은 유지된다.
 * 부모가 열린 서브뷰에 양보하므로 부모와 동시에 열려도 서브뷰부터 닫힌다.
 *
 * @example
 * ```tsx
 * const [subOpen, setSubOpen] = useState(false);
 *
 * <Modal
 *   open={open}
 *   onOpenChange={setOpen}
 *   title="한도 수정"
 *   subView={
 *     <ModalSubView open={subOpen} onOpenChange={setSubOpen} title="변경 이력">
 *       <AuditLogList ... />
 *     </ModalSubView>
 *   }
 * >
 *   <button onClick={() => setSubOpen(true)}>변경 이력 보기</button>
 * </Modal>
 * ```
 */
export function ModalSubView({
  open,
  onOpenChange,
  onBack,
  title,
  headerRight,
  bodyPadded = true,
  contentPadded = true,
  variant = "full",
  children,
}: ModalSubViewProps) {
  const messages = useMessages();
  const goBack = useCallback(() => {
    onBack?.();
    onOpenChange?.(false);
  }, [onBack, onOpenChange]);
  const overlayId = useId();
  const { move, cssMove, seconds, spring } = useThemedMotion();
  const [sheet, setSheet] = useState<HTMLDivElement | null>(null);
  const [backdrop, setBackdrop] = useState<HTMLDivElement | null>(null);
  const [drawerRoot, setDrawerRoot] = useState<HTMLDivElement | null>(null);
  const { isOpen: parentOpen, trapFocus, registerSubView, isTopSubView } =
    useContext(ModalFocusTrapContext);
  const enabled = open && parentOpen;

  // 표시 전에 부모 설명 연결을 해제하고 포커스 소유권도 서브뷰에 넘긴다.
  useLayoutEffect(() => {
    if (!enabled) return;
    return registerSubView(overlayId);
  }, [enabled, overlayId, registerSubView]);

  useEffect(() => {
    if (!enabled) return;
    overlayStack.push(overlayId);
    return () => overlayStack.pop(overlayId);
  }, [enabled, overlayId]);

  useFocusTrap(sheet, {
    enabled,
    trapFocus,
    canTrap: () => isTopSubView(overlayId),
    // 덮지 않은 부모 시트 영역(헤더·footer)은 Tab 고리에 남긴다.
    cover: variant === "drawer" ? drawerRoot : sheet,
  });

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // 부모와 동시에 열려 부모가 스택 top이 된 경우에도 등록된 서브뷰가 우선한다.
      if (!isTopSubView(overlayId)) return;
      goBack();
    };
    if (enabled) window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [enabled, goBack, overlayId, isTopSubView]);

  const header = (
    <div {...slot("modal-sub-view-header")} className="flex items-center gap-2 border-b border-border-subtle px-4 py-3">
      <button
        type="button"
        onClick={goBack}
        className="rounded-control-medium p-1 text-fg-muted transition-colors hover:bg-bg-subtle hover:text-fg-default"
        aria-label={messages.back}
      >
        <ArrowLeft className="h-4 w-4" />
      </button>
      {title && (
        <div className="flex-1 text-sm font-semibold text-fg-default">
          {title}
        </div>
      )}
      {headerRight}
    </div>
  );

  // 바디. bodyPadded면 mx-4로 스크롤바를 시트 가장자리에서 떼어 본 Modal과 일관된 모양.
  // contentPadded면 children을 px-4 py-5 wrapper로 감싸 콘텐츠 가장자리 여백 확보.
  const body = (
    <div
      // transform-[translateZ(0)] — 부모 Modal의 중앙정렬 translate transform 레이어 안에서
      // 그려지므로 본 Modal 바디와 같은 Chrome 합성 페인트 버그(긴 스크롤 콘텐츠 리렌더 시 백지)에
      // 노출된다. transform-gpu 유틸 대신 임의값을 쓰는 이유는 Modal.tsx 바디 주석 참고(v4 폴백 회피).
      className={cn(
        "ui-scrollbar transform-[translateZ(0)] flex-1 overflow-y-auto overflow-x-hidden",
        bodyPadded && "mx-1 sm:mx-4",
      )}
    >
      {contentPadded ? (
        <div className="px-2 py-3 sm:px-4 sm:py-5">{children}</div>
      ) : (
        children
      )}
    </div>
  );

  if (variant === "drawer") {
    // Drawer 변형 — 부모 시트 우측에서 슬라이드 인 하는 사이드 드로어 + 백드롭.
    return (
      <AnimatePresence>
        {open && (
          <div ref={setDrawerRoot} className="absolute inset-0 z-10">
            <WaitForCss node={backdrop} isInert={false}>
              <div
                {...slot("modal-sub-view-backdrop")}
                ref={setBackdrop}
                onClick={goBack}
                // 시트 내부 로컬 백드롭 — 전역 bg-overlay(다크 60%)보다 약한 모드 불변 40%.
                // 이미 스크림 위에 뜬 시트를 한 번 더 덮으므로 독자 축으로 둔다(avocado와 동일).
                className="ui-motion-fade absolute inset-0 bg-black/40"
                style={fadeStyle(cssMove(0.2))}
              />
            </WaitForCss>
            <WaitForCss node={sheet}>
              <motion.div
                {...slot("modal-sub-view", { variant })}
                ref={setSheet}
                tabIndex={-1}
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{
                  x: "100%",
                  transition: move({ duration: seconds(0.2), ease: [0.4, 0, 1, 1] }),
                }}
                transition={move(spring(30, 320))}
                className="absolute right-0 top-0 bottom-0 flex w-[85%] max-w-md flex-col bg-bg-surface text-fg-default shadow-overlay outline-none"
              >
                {header}
                {body}
              </motion.div>
            </WaitForCss>
          </div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {open && (
        <WaitForCss node={sheet}>
          <motion.div
            {...slot("modal-sub-view", { variant })}
            ref={setSheet}
            tabIndex={-1}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={move({ duration: seconds(0.25), ease: "easeOut" })}
            className="absolute inset-0 z-10 flex flex-col bg-bg-surface text-fg-default outline-none"
          >
            {header}
            {body}
          </motion.div>
        </WaitForCss>
      )}
    </AnimatePresence>
  );
}
