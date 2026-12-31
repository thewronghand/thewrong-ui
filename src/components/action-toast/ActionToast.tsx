import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import toast, { type Toast } from "react-hot-toast";

import { slot } from "@/components/_shared/slot";
import { usePresence } from "@/components/_shared/use-presence";
import { useFocusTrap, useIsMobile } from "@/hooks";
import { ACTION_TOAST_OVERLAY_ID, ACTION_TOAST_PRIORITY, overlayStack } from "@/lib/overlay-stack";
import { ThemedPortalContent } from "@/lib/theme-scope";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { InputSheet, RowSheet, SheetMeasure, StackedSheet, type SheetContentProps } from "./sheet-layouts";
import { CloseButton, ToneIcon, type SheetSize } from "./sheet-parts";
import type { ActionToastButton, ActionToastInput, ActionToastTone } from "./types";
import { useIsMultiLine } from "./use-is-multi-line";

const ACTION_TOAST_ID = "action-toast-singleton";

/**
 * 액티브 상태를 모듈 플래그 + overlayStack 양쪽에 반영.
 * - 플래그(isActive): isActionToastActive() 조회용 (하위호환/명시적 체크)
 * - overlayStack: Modal/Drawer가 action-toast를 직접 import하지 않고도 "토스트가 top이면
 *   ESC/백드롭 양보"가 자동 성립하도록 하는 조정 채널. (레이어드 모달 회피)
 */
function setActionToastActive(active: boolean) {
  isActive = active;
  if (active) {
    overlayStack.push(ACTION_TOAST_OVERLAY_ID, ACTION_TOAST_PRIORITY);
  } else {
    overlayStack.pop(ACTION_TOAST_OVERLAY_ID);
  }
}

interface ShowActionToastArgs {
  /**
   * 본문. ReactNode를 받지만 Select·MultiSelect·Popover·Tooltip·DatePicker 같은 부유 패널은 넣지 않는다 —
   * 토스트(z-toast 150)가 부유 패널(z-floating 100)보다 위라, 패널이 열리면 시트 아래로 깔린다.
   * 선택이 필요하면 토스트 대신 Modal을 쓴다. `icon`·액션 `label`도 같다.
   */
  message: ReactNode;
  actions: ActionToastButton[];
  /** 톤. 좌측 아이콘 색상에만 반영(배경/텍스트는 일반 토스트와 동일한 다크 그레이). */
  tone?: ActionToastTone;
  /** 좌측 아이콘 커스텀. 미지정 시 톤별 기본 아이콘. null이면 아이콘 숨김. */
  icon?: ReactNode | null;
  input?: ActionToastInput;
  /** 자동으로 닫힐 때까지의 시간(ms). 기본값은 자동으로 닫히지 않는 Infinity. @default Infinity */
  duration?: number;
  /** 토스트 폭(px) 커스텀. 기본 680(일반 토스트와 동일). 모바일은 viewport-32px로 자동 fit. */
  widthPx?: number;
  /**
   * 백드롭 노출 여부. 기본 true(모달 위 결정 강제용).
   * true면 열릴 때 포커스가 입력칸이나 첫 버튼으로 오고 Tab이 토스트 안에서 돈다. 닫히면 원래 자리로 돌아간다.
   * 바로 Enter를 눌러도 하던 일이 바뀌지 않도록 `actions`의 첫 버튼에 취소를 둔다.
   * false면 하던 일을 막지 않도록 `input`이 있을 때만 입력칸으로 옮기고, 가두지 않는다. 닫을 때 안에 있던 포커스는 돌려준다.
   * 단순 알림(예: 새 버전 안내)처럼 사용자 동작을 막을 필요 없을 때 false.
   * false면 클릭-아웃 dismiss도 비활성.
   */
  backdrop?: boolean;
  /**
   * 시트(카드) 루트에 병합되는 클래스. `cn`(tailwind-merge)으로 병합된다. 백드롭에는 적용 안 됨.
   * 폭은 `widthPx`로 고정하는 것이 정책이므로 너비 클래스 대신 `widthPx`를 우선 쓸 것.
   */
  className?: string;
}

/**
 * 액션 토스트가 현재 떠 있는지 추적하는 모듈 플래그.
 * show/dismiss 시점에 갱신. Modal/Drawer가 ESC/백드롭 우선순위 결정에 사용.
 */
let isActive = false;
let activeGeneration = 0;
/** 닫혀 있다가 열릴 때만 는다. 열린 채 덮어쓰면 그대로다. */
let openCount = 0;

/**
 * 사용자 결정이 필요한 액션 토스트. 기본적으로 자동 닫힘이 없으며, `duration`을 지정하면 해당 시간이 지난 뒤 닫힌다.
 * 위치는 전역 Toaster를 따름(데스크탑=bottom-center, 모바일=top-center).
 * 한 번에 최대 1개만 노출(같은 id로 덮어쓰기).
 *
 * 컨벤션: 다크 시트 위에서 outlined 버튼은 border가 묻혀 가독성이 떨어진다.
 * 액션 버튼은 `appearance: "filled"`로 통일할 것.
 *
 * 사용 전 앱 루트에 `react-hot-toast`의 `<Toaster />`가 마운트돼 있어야 한다.
 */
export function showActionToast({
  message,
  actions,
  tone = "warning",
  icon,
  input,
  duration = Infinity,
  widthPx,
  backdrop = true,
  className,
}: ShowActionToastArgs): string {
  const generation = ++activeGeneration;
  if (!isActive) openCount += 1;
  const openId = openCount;
  setActionToastActive(true);
  return toast.custom(
    (t: Toast) => (
      <ActionToastView
        toastInstance={t}
        generation={generation}
        openId={openId}
        message={message}
        actions={actions}
        tone={tone}
        icon={icon}
        input={input}
        widthPx={widthPx}
        backdrop={backdrop}
        className={className}
      />
    ),
    {
      id: ACTION_TOAST_ID,
      duration,
    },
  );
}

/** 열려 있는 액션 토스트를 닫는다. */
export function dismissActionToast() {
  toast.dismiss(ACTION_TOAST_ID);
  setActionToastActive(false);
}

/** 액션 토스트가 지금 떠 있는지. */
export function isActionToastActive(): boolean {
  return isActive;
}

const SIZES: Record<"mobile" | "desktop", SheetSize> = {
  mobile: { icon: "h-4 w-4", text: "text-xs", gap: "gap-2", rowPadding: "px-3 py-2.5", stackPadding: "px-3 py-3", control: "mini" },
  desktop: { icon: "h-4.5 w-4.5", text: "text-sm", gap: "gap-3", rowPadding: "px-4 py-3", stackPadding: "px-4 py-3.5", control: "small" },
};

interface ActionToastViewProps extends Pick<ShowActionToastArgs, "message" | "actions" | "icon" | "input" | "widthPx" | "className"> {
  toastInstance: Toast;
  generation: number;
  openId: number;
  tone: ActionToastTone;
  backdrop: boolean;
}

function ActionToastView({
  toastInstance: { visible: isVisible },
  generation,
  openId,
  message,
  actions,
  tone,
  icon,
  input,
  widthPx = 680,
  backdrop,
  className,
}: ActionToastViewProps) {
  const messages = useMessages();
  const isMobile = useIsMobile();
  const size = isMobile ? SIZES.mobile : SIZES.desktop;
  // react-hot-toast는 닫은 뒤에도 1초 남기므로, 닫는 움직임이 끝나는 대로 먼저 지운다.
  const sheetPresence = usePresence(isVisible, { isInert: false });
  const backdropPresence = usePresence(isVisible, { isInert: false });

  const [inputValue, setInputValue] = useState(input?.defaultValue ?? "");
  const fieldRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  useEffect(() => {
    if (isVisible && input) fieldRef.current?.focus({ preventScroll: true });
  }, [input, isVisible]);

  // 직접 dismiss, 자동 닫힘, 직접 remove와 언마운트도 활성 상태를 해제한다.
  // 같은 ID가 새 토스트로 교체된 뒤 이전 뷰의 cleanup이 새 항목을 해제하지 않게 한다.
  useEffect(() => {
    if (generation !== activeGeneration) return;
    setActionToastActive(isVisible);
  }, [generation, isVisible]);

  useEffect(() => {
    return () => {
      if (generation === activeGeneration) setActionToastActive(false);
    };
  }, [generation]);

  // 백드롭이 있으면 뒤의 화면을 쓸 수 없으므로 모달처럼 포커스를 가둔다. 없으면 위에서 입력칸에만 옮긴다.
  const [sheet, setSheet] = useState<HTMLDivElement | null>(null);
  const keepSheet = sheetPresence.ref;
  const sheetRef = useCallback(
    (node: HTMLDivElement | null) => {
      setSheet(node);
      keepSheet(node);
    },
    [keepSheet],
  );
  const { focusInside, restoreFocus } = useFocusTrap(sheet, {
    enabled: isVisible,
    trapFocus: backdrop,
    initialFocus: backdrop ? undefined : false,
    canTrap: () => overlayStack.isTop(ACTION_TOAST_OVERLAY_ID),
  });

  // action-toast는 overlayStack에서 항상 최상위(priority)라 Modal/Drawer의 ESC 핸들러는 isTop 가드에 막혀 양보한다.
  // 각 오버레이가 자기 dismiss를 소유하므로 여기서 직접 닫는다.
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape" && overlayStack.isTop(ACTION_TOAST_OVERLAY_ID)) dismissActionToast();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const { measureRef, isMultiLine } = useIsMultiLine(message, sheet);
  const isStacked = isMobile && isMultiLine && !input;

  // 다른 토스트로 바뀌거나 세로 배치로 바뀌면 포커스된 버튼이 사라지거나 꺼진다.
  useEffect(() => {
    // 버튼이 모두 꺼진 동안 시트가 대신 받던 포커스는 다시 켜진 버튼으로 옮긴다.
    if (sheet && document.activeElement === sheet) sheet.blur();
    focusInside();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generation, isStacked]);

  // 같은 ACTION_TOAST_ID로 덮어쓰면 react-hot-toast가 동일 React 트리를 재사용해
  // useState 초기값이 갱신되지 않는다. 닫혔다가 다시 열리거나, defaultValue가 바뀌거나, input 자체가 추가/제거될 때 동기화.
  // 그 밖에 열린 채 덮어쓰면 입력하던 값을 지킨다.
  useLayoutEffect(() => {
    setInputValue(input?.defaultValue ?? "");
  }, [openId, input?.defaultValue, input?.type]);

  const runAction = (action: ActionToastButton) => {
    if (action.closeOnClick ?? true) {
      dismissActionToast();
      // 동작이 모달을 열면 모달은 이때의 포커스를 기억했다가 돌려준다. 사라질 버튼 대신 원래 자리를 남긴다.
      restoreFocus();
    }
    action.onClick(inputValue);
  };

  const messageId = useId();
  const content: SheetContentProps = {
    size,
    messageId,
    message,
    icon: icon === undefined ? <ToneIcon tone={tone} size={size} /> : icon,
    actions,
    onAction: runAction,
    // 백드롭이 없으면 바깥을 눌러 닫을 수 없으므로 닫기 버튼을 둔다.
    closeButton: backdrop ? null : <CloseButton size={size} onClose={dismissActionToast} />,
  };

  return (
    <>
      {/*
        약한 백드롭. body로 portal해야 viewport 전체를 덮는다.
        visible=false일 때 pointer-events를 끊어 잔상 백드롭이 클릭을 가로채는 것을 방지.
      */}
      {backdrop && backdropPresence.isMounted &&
        createPortal(
          <ThemedPortalContent><div
            {...slot("action-toast-backdrop")}
            ref={backdropPresence.ref}
            onClick={dismissActionToast}
            className={cn(
              "ui-motion-fade fixed inset-0 z-toast-backdrop bg-bg-toast-backdrop",
              !isVisible && "pointer-events-none",
            )}
            aria-hidden
          /></ThemedPortalContent>,
          document.body,
        )}
      {/*
        시트 본체. 전역 Toaster position을 따르므로 fade + scale 위주.
        시트도 visible=false 동안 pointer-events-none.
      */}
      {sheetPresence.isMounted && (
        <div
          ref={sheetRef}
          {...slot("action-toast", { tone })}
          // `dark` 클래스를 시트 자체에 박아, 내부 Input/Textarea/Button 같은 공용 컴포넌트가
          // 호스트 페이지의 라이트/다크 모드와 무관하게 항상 다크 톤으로 렌더되도록 강제.
          className={cn(
            "ui-motion-settle dark relative rounded-toast bg-bg-toast text-fg-toast shadow-overlay",
            !isVisible && "pointer-events-none",
            className,
          )}
          style={{ width: `min(${widthPx}px, calc(100vw - 32px))` }}
          role="alertdialog"
          data-ui-action-toast=""
          aria-modal={backdrop ? "true" : undefined}
          aria-label={messages.actionNeeded}
          aria-describedby={messageId}
        >
          {input ? (
            <InputSheet {...content} input={input} fieldRef={fieldRef} value={inputValue} onValueChange={setInputValue} />
          ) : (
            <>
              <SheetMeasure {...content} measureRef={measureRef} />
              {isStacked ? <StackedSheet {...content} /> : <RowSheet {...content} />}
            </>
          )}
        </div>
      )}
    </>
  );
}
