import {
  FloatingFocusManager,
  type FloatingContext,
  type useInteractions,
} from "@floating-ui/react";
import { AnimatePresence, motion } from "motion/react";
import {
  useContext,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

import { FloatingPortal } from "@/components/_shared/floating-portal";
import { useThemedMotion } from "@/components/_shared/themed-motion";
import { slot } from "@/components/_shared/slot";
import { BOTTOM_SHEET_FORM } from "@/components/bottom-sheet/BottomSheet";
import {
  ModalFocusTrapContext,
  defaultModalFocusTrapContext,
} from "@/components/modal/ModalFocusTrapContext";
import { useBottomSheetDrag, useIsMobile, useScrollLock } from "@/hooks";
import { cn } from "@/lib/utils";

/** 명시된 설정이 없으면 Modal 안에서 popover로 표시한다. */
export function usePickerMobile(disableMobileSheet?: boolean) {
  const isMobile = useIsMobile();
  const modal = useContext(ModalFocusTrapContext);
  const disableSheet =
    disableMobileSheet ?? (modal !== defaultModalFocusTrapContext);
  return {
    isMobile,
    useSheet: isMobile && !disableSheet,
  };
}

interface PickerSheetProps {
  isOpen: boolean;
  onClose: () => void;
  useSheet: boolean;
  context: FloatingContext;
  setFloating: (node: HTMLElement | null) => void;
  floatingStyles: CSSProperties;
  getFloatingProps: ReturnType<typeof useInteractions>["getFloatingProps"];
  desktopClassName: string;
  initialFocus?: number | RefObject<HTMLElement | null>;
  children: ReactNode;
}

/** 피커의 floating 패널과 모바일 시트 표면. 내용과 선택 상태는 호출부가 소유한다. */
export function PickerSheet({
  isOpen,
  onClose,
  useSheet,
  context,
  setFloating,
  floatingStyles,
  getFloatingProps,
  desktopClassName,
  initialFocus = -1,
  children,
}: PickerSheetProps) {
  // 내용과 포커스는 floating-ui가 맡으므로 BottomSheet 대신 움직임만 같이 쓴다.
  const transitions = BOTTOM_SHEET_FORM.transitions(useThemedMotion());
  const { sheetProps, handleProps } = useBottomSheetDrag({ onDismiss: onClose });
  useScrollLock(isOpen && useSheet);

  return (
    <FloatingPortal>
      {useSheet ? (
        <>
          <AnimatePresence>
            {isOpen && (
              <motion.div
                key="picker-dimmer"
                {...slot("picker-backdrop")}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={transitions.backdrop}
                className="fixed inset-0 z-overlay bg-bg-overlay"
                onClick={onClose}
              />
            )}
          </AnimatePresence>
          <AnimatePresence>
            {isOpen && (
              <motion.div
                key="picker-sheet"
                {...slot("picker-panel", { sheet: true })}
                ref={setFloating}
                {...getFloatingProps()}
                initial={BOTTOM_SHEET_FORM.hidden}
                animate={{ y: 0 }}
                exit={{ ...BOTTOM_SHEET_FORM.hidden, transition: transitions.exit }}
                transition={transitions.enter}
                {...sheetProps}
                className="fixed inset-x-0 bottom-0 z-overlay flex flex-col gap-5 rounded-t-2xl bg-bg-surface text-fg-default p-5 pb-[max(20px,env(safe-area-inset-bottom))] shadow-overlay"
              >
                <div
                  {...handleProps}
                  className={cn("self-center h-1 w-10 rounded-full bg-bg-handle", handleProps.className)}
                />
                {children}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      ) : (
        isOpen && (
          <FloatingFocusManager
            context={context}
            modal={false}
            initialFocus={initialFocus}
          >
            <div
              {...slot("picker-panel", { sheet: false })}
              ref={setFloating}
              style={floatingStyles}
              {...getFloatingProps()}
              data-picker-panel=""
              className={desktopClassName}
            >
              {children}
            </div>
          </FloatingFocusManager>
        )
      )}
    </FloatingPortal>
  );
}
