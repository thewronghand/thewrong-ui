import {
  autoUpdate,
  flip,
  FloatingFocusManager,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useMergeRefs,
  useRole,
} from "@floating-ui/react";
import { cloneElement, Fragment, useContext, useRef, useState, version, type HTMLProps, type ReactElement, type ReactNode, type Ref, type RefObject } from "react";

import { FloatingPortal } from "@/components/_shared/floating-portal";
import { sideOf, useUntilPlaced } from "@/components/_shared/side";
import { slot } from "@/components/_shared/slot";
import { useLastOpenContent, usePresence } from "@/components/_shared/use-presence";
import { useReturnFocus } from "@/components/_shared/use-return-focus";
import { BottomSheet } from "@/components/bottom-sheet";
import { defaultModalFocusTrapContext, ModalFocusTrapContext } from "@/components/modal/ModalFocusTrapContext";
import { useIsMobile } from "@/hooks/useMediaQuery";

/** 모든 피커가 함께 받는 것. */
export interface PickerProps {
  /**
   * 누르면 피커가 열리는 버튼 하나. `Button`이나 `<button>`처럼 받은 props와 ref를 실제 버튼에 넘기는 요소를 준다.
   * 감싸는 요소 없이 이 버튼에 바로 열림 상태를 붙인다.
   */
  children: ReactElement;
  /** 열지 못하게 한다. 버튼도 함께 비활성화한다. @default false */
  disabled?: boolean;
  /**
   * true면 모바일에서도 바텀시트 대신 popover로 연다. 생략하면 `Modal`, `Drawer`, `BottomSheet` 안에서만 popover로 열고,
   * false면 그 안에서도 바텀시트로 연다.
   */
  disableMobileSheet?: boolean;
}

interface PickerPanel {
  close: () => void;
  /** 고른 값을 알리고 닫는다. 알리는 자리에서 모달을 열 수 있게 포커스를 먼저 버튼으로 돌려준다. */
  apply: (report: () => void) => void;
  isMobile: boolean;
  /** 열릴 때 포커스할 칸에 붙인다. */
  initialFocusRef: RefObject<HTMLButtonElement | null>;
}

interface PickerSurfaceProps extends PickerProps {
  /** 대화상자의 이름. 시트에서는 제목으로 보인다. */
  title: string;
  /** false면 popover를 열어도 포커스를 버튼에 둔다. @default true */
  movesFocus?: boolean;
  /** 열 때마다 새로 만드는 내용. 닫히는 동안에는 다시 그리지 않으므로, 그때 바뀔 것은 내용 안의 state로 둔다. */
  content: (panel: PickerPanel) => ReactNode;
}

const PLACEMENT = [
  offset(8),
  // DateInput의 달력 버튼은 필드 오른쪽 끝에 있다. 왼쪽으로 열면 입력을 덮으므로 오른쪽을 먼저 쓴다.
  flip({ fallbackAxisSideDirection: "end" }),
  // 들어갈 자리가 없으면 버튼을 덮더라도 화면 안에 둔다. 화면이 더 낮으면 패널 안에서 스크롤해 적용 버튼에 닿는다.
  shift({ padding: 8, crossAxis: true }),
];

/** React 19는 ref가 props에, 18은 요소에 있다. */
const getRef = (element: ReactElement) =>
  (Number.parseInt(version, 10) >= 19 ? (element.props as { ref?: Ref<HTMLElement> }).ref : (element as unknown as { ref?: Ref<HTMLElement> }).ref) ?? null;

/** 피커의 버튼과 열린 화면. 넓으면 popover, 모바일에서는 바텀시트로 연다. */
export function Picker({ children, disabled = false, disableMobileSheet, title, movesFocus = true, content }: PickerSurfaceProps) {
  const trigger = children as ReactElement<HTMLProps<HTMLElement>>;
  const isDisabled = disabled || Boolean(trigger.props.disabled);
  const [isRequested, setIsRequested] = useState(false);
  // 열어 둔 채 막히면 닫는다. 다시 풀려도 저절로 열리지 않는다.
  if (isRequested && isDisabled) setIsRequested(false);
  const isOpen = isRequested && !isDisabled;
  const [openCount, setOpenCount] = useState(0);
  const handleOpenChange = (next: boolean) => {
    if (next && !isRequested) setOpenCount((count) => count + 1);
    setIsRequested(next);
  };
  const initialFocusRef = useRef<HTMLButtonElement | null>(null);

  const isMobile = useIsMobile();
  const isInOverlay = useContext(ModalFocusTrapContext) !== defaultModalFocusTrapContext;
  const isSheet = isMobile && !(disableMobileSheet ?? isInOverlay);

  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: handleOpenChange,
    placement: "bottom-start",
    whileElementsMounted: autoUpdate,
    middleware: PLACEMENT,
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useClick(context, { enabled: !isDisabled }),
    // 시트는 스스로 ESC와 바깥 누름을 처리한다.
    useDismiss(context, { enabled: !isSheet }),
    useRole(context, { role: "dialog" }),
  ]);
  const triggerRef = useMergeRefs([refs.setReference, getRef(trigger)]);
  const presence = usePresence(isOpen);
  const setPanel = useMergeRefs([refs.setFloating, presence.ref]);
  const keepContent = useLastOpenContent(isOpen);

  const untilPlaced = useUntilPlaced(context);
  const returnFocus = useReturnFocus(context);
  const close = () => setIsRequested(false);
  const apply = (report: () => void) => {
    returnFocus.returnNow();
    report();
    close();
  };
  // 닫히는 도중에 다시 열어도 내용은 새것이다.
  const panel = keepContent(() => <Fragment key={openCount}>{content({ close, apply, isMobile, initialFocusRef })}</Fragment>);
  return (
    <>
      {cloneElement(trigger, {
        ...getReferenceProps(trigger.props),
        // 시트는 id를 따로 가지므로 이어 줄 대상이 없다.
        ...(isSheet && { "aria-controls": undefined }),
        ...(isDisabled && { disabled: true }),
        ref: triggerRef,
      })}
      {isSheet ? (
        <BottomSheet open={isOpen} onOpenChange={handleOpenChange} title={title} initialFocus={initialFocusRef} padding="medium">
          {panel}
        </BottomSheet>
      ) : (
        presence.isMounted && (
          <FloatingPortal>
            <FloatingFocusManager
              context={context}
              // 닫히는 애니메이션을 기다리지 않고 포커스를 바로 돌려준다.
              disabled={!isOpen}
              modal={false}
              initialFocus={movesFocus ? initialFocusRef : -1}
              returnFocus={returnFocus.target}
            >
              <div
                {...slot("picker-panel", { side: sideOf(context.placement) })}
                {...untilPlaced}
                ref={setPanel}
                style={floatingStyles}
                {...getFloatingProps()}
                aria-label={title}
                data-picker-panel=""
                className="ui-scrollbar z-floating max-h-[calc(100dvh-16px)] max-w-[calc(100vw-16px)] overflow-y-auto rounded-2xl border border-border-subtle bg-bg-surface p-5 text-fg-default shadow-tooltip"
              >
                {panel}
              </div>
            </FloatingFocusManager>
          </FloatingPortal>
        )
      )}
    </>
  );
}
