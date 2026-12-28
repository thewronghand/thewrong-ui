import {
  arrow,
  autoUpdate,
  flip,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useMergeRefs,
} from "@floating-ui/react";
import { type MouseEvent, type ReactNode, useId, useRef, useState } from "react";

import { FloatingPortal } from "@/components/_shared/floating-portal";
import { sideOf } from "@/components/_shared/side";
import { slot } from "@/components/_shared/slot";
import { usePresence } from "@/components/_shared/use-presence";
import { useMessages } from "@/locale/context";

export interface InfoTooltipProps {
  /**
   * 도움말 내용. 강조나 줄바꿈을 넣을 수 있다. 버튼이나 링크는 누를 수 없으므로 넣지 않는다(필요하면 `Popover`).
   * 닫혀 있어도 읽히도록 숨긴 사본을 함께 그리므로 `id`를 넣지 않는다.
   */
  content: ReactNode;
  /** 뜨는 방향. 공간이 부족하면 반대편으로 바뀐다. @default "top" */
  position?: "top" | "bottom" | "left" | "right";
  /** 물음표의 이름. 한 화면에 여럿이면 "정산 주기 도움말"처럼 무엇의 도움말인지 적는다. @default "Help" */
  "aria-label"?: string;
}

/** 화살표를 내용 상자의 어느 변에 붙이는지. */
const ARROW_SIDE = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;

/**
 * 라벨 옆 물음표 도움말.
 *
 * - 마우스를 올리거나, 키보드로 포커스하거나, 누르면 열린다. 터치 화면에서는 눌러서 연다.
 * - 누르면 마우스를 치워도 남는다. 다시 누르거나 바깥을 누르거나 ESC를 누르면 닫힌다.
 * - 내용은 닫혀 있어도 물음표의 설명으로 이어져 스크린리더가 읽는다.
 * - 다른 버튼이나 글자에 붙이는 힌트는 `Tooltip`, 안에서 조작할 내용은 `Popover`를 쓴다.
 *
 * @example
 * ```tsx
 * <label htmlFor="cycle">정산 주기</label>
 * <InfoTooltip aria-label="정산 주기 도움말" content={<>영업일 기준 <b>D+2</b></>} />
 * ```
 */
export function InfoTooltip({ content, position = "top", "aria-label": ariaLabel }: InfoTooltipProps) {
  const messages = useMessages();
  const [isOpen, setIsOpen] = useState(false);
  const arrowRef = useRef<HTMLDivElement | null>(null);
  const descriptionId = useId();
  const { refs, floatingStyles, context, middlewareData, placement } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    placement: position,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(8),
      flip({ fallbackAxisSideDirection: position === "left" || position === "right" ? "start" : "none" }),
      shift({ padding: 8 }),
      arrow({ element: arrowRef, padding: 8 }),
    ],
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    // 터치에서 흉내 낸 mouseenter가 먼저 열면 누른 것이 닫는 동작이 된다.
    useHover(context, { mouseOnly: true }),
    useFocus(context),
    useClick(context),
    useDismiss(context),
  ]);
  const presence = usePresence(isOpen);
  const setFloating = useMergeRefs([refs.setFloating, presence.ref]);
  const side = sideOf(placement);

  return (
    <span className="inline-flex items-center">
      {/*
        <button>은 쓰지 않는다. <label> 안에 두면 라벨이 입력칸 대신 이 버튼을 가리키고,
        <fieldset disabled> 안에서는 도움말까지 꺼진다.
      */}
      <span
        {...slot("info-tooltip")}
        ref={refs.setReference}
        role="button"
        tabIndex={0}
        aria-label={ariaLabel ?? messages.help}
        aria-describedby={descriptionId}
        {...getReferenceProps({
          // 라벨 안에 있어도 라벨이 가리키는 입력칸을 누르지 않고, 누를 수 있는 행이나 제목 안에서도 도움말만 연다.
          onClick: (event: MouseEvent) => {
            event.preventDefault();
            event.stopPropagation();
          },
        })}
        // 보이는 크기는 14px로 두고 누르는 자리만 24px로 넓힌다.
        className="relative inline-flex size-3.5 shrink-0 cursor-help items-center justify-center rounded-full bg-primary transition-colors outline-none select-none before:absolute before:-inset-[5px] hover:bg-primary-hover focus-visible:ring-button focus-visible:ring-focus-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-surface"
      >
        <span aria-hidden="true" className="text-[9px] font-bold text-fg-on-primary">?</span>
        <span id={descriptionId} hidden>{content}</span>
      </span>
      {presence.isMounted && (
        <FloatingPortal>
          <div
            {...slot("info-tooltip-content")}
            ref={setFloating}
            style={floatingStyles}
            {...getFloatingProps()}
            role="tooltip"
            className="ui-motion-fade pointer-events-none z-floating w-64 max-w-[calc(100vw-1rem)] rounded-tooltip bg-bg-tooltip px-3 py-2 text-xs whitespace-normal text-fg-tooltip shadow-overlay"
          >
            {content}
            <div
              ref={arrowRef}
              className="absolute size-2 rotate-45 bg-bg-tooltip"
              style={{ left: middlewareData.arrow?.x, top: middlewareData.arrow?.y, [ARROW_SIDE[side]]: -4 }}
            />
          </div>
        </FloatingPortal>
      )}
    </span>
  );
}
