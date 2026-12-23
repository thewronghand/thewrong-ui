import {
  autoUpdate,
  flip,
  offset,
  shift,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
} from "@floating-ui/react";
import { type FocusEvent, type ReactNode, useId, useLayoutEffect, useState } from "react";

import { FloatingPortal } from "@/components/_shared/floating-portal";
import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

const FOCUSABLE = ":is(a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]:not([contenteditable='false'])):not([tabindex='-1'], [type='hidden'], :disabled)";

export interface TooltipProps {
  children: ReactNode;
  /**
   * 툴팁 내용. `string`이면 한 줄(`whitespace-nowrap`)로 그린다. 불릿 목록처럼 조립한 `ReactNode`를 넘기면
   * 최대 폭(20rem, `max-w-xs`) 안에서 여러 줄로 그린다 — 줄바꿈 여부는 별도 prop 없이 내용의 타입으로 정한다.
   * 문자열 안의 `\n`은 줄바꿈하지 않는다(여러 줄이 필요하면 ReactNode로 넘긴다).
   *
   * 빈 내용: `null`·`undefined`·`false`(`true` 포함, React가 그리지 않는 값)·`""`·공백뿐인 문자열이면 툴팁을 열지 않고
   * 트리거에 툴팁 연결(aria)도 붙이지 않는다. `0` 같은 숫자는 React가 그리는 값이라 내용으로 보고 연다.
   * 툴팁은 포인터를 받지 않으므로 버튼·링크 같은 상호작용 요소는 넣지 않는다(필요하면 `Popover`).
   *
   * 설명은 열린 동안 `aria-describedby`로 이어진다. 붙는 곳은 children 안에서 포커스된 요소이고, 포커스가 없으면 첫 번째
   * 포커스할 수 있는 요소다. 그런 요소가 없으면 children을 감싼 span이다. 이미 있던 설명은 남긴다.
   * 열려야 읽히므로 꼭 알아야 하는 정보는 툴팁에만 두지 않는다.
   */
  content: ReactNode;
  /** 뜨는 방향. 공간이 부족하면 반대편으로 바뀐다. */
  position?: "top" | "bottom" | "left" | "right";
  /** hover/focus 후 노출까지 딜레이(ms). 기본 100. */
  delayMs?: number;
}

/**
 * 툴팁 — `@floating-ui/react` 기반.
 *
 * - **자동 flip**: 위 공간 부족하면 아래로 자동 전환
 * - **viewport boundary clamp**: 화면 끝에 닿으면 자동 shift
 * - **스크롤/resize 자동 추적**: trigger가 움직여도 따라감
 * - **Portal 렌더**: 부모 overflow:hidden에 잘리지 않음
 * - **focus/keyboard 접근성** 내장
 *
 * hover/focus로 뜨는 짧은 힌트에 쓴다. 문자열은 한 줄, 불릿 목록 같은 ReactNode는 최대 폭 20rem 안에서
 * 여러 줄로 그린다. 툴팁은 포인터를 받지 않는 설명 전용이므로 안에서 클릭·선택이 필요한
 * 콘텐츠는 `Popover`를 쓸 것. 물음표 아이콘 도움말은 `InfoTooltip`.
 *
 * @example
 * ```tsx
 * <Tooltip content="최근 30일 기준">
 *   <InfoIcon />
 * </Tooltip>
 * ```
 */
export function Tooltip({
  children,
  content,
  position = "top",
  delayMs = 100,
}: TooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  // React가 그리지 않는 값(null·undefined·boolean)과 공백뿐인 문자열만 내용 없음으로 본다.
  // 0 같은 숫자는 React가 그리는 값이라 내용이다(Boolean(0)으로 판정하면 빈 내용이 된다).
  const hasContent =
    content != null &&
    typeof content !== "boolean" &&
    (typeof content !== "string" || content.trim().length > 0);

  const { refs, floatingStyles, context } = useFloating({
    // 빈 내용은 열림 상태에 참여하지 않는다. open을 파생값으로 두면 열린 채 내용이 비워지는 렌더에서도 깜빡이지 않는다.
    open: hasContent && isOpen,
    onOpenChange: (nextOpen) => setIsOpen(hasContent && nextOpen),
    placement: position,
    // hover/scroll 시 위치 자동 갱신.
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(6),
      // 공간 부족 시 반대편으로 flip. 위/아래 툴팁은 옆으로 돌리면 이웃 요소를 덮으므로 좌/우만 축을 바꾼다.
      flip({
        fallbackAxisSideDirection:
          position === "left" || position === "right" ? "start" : "none",
      }),
      // viewport 경계로 shift, 8px 여백.
      shift({ padding: 8 }),
    ],
  });

  const hover = useHover(context, { delay: { open: delayMs, close: 0 } });
  const focus = useFocus(context);
  const dismiss = useDismiss(context);
  const tooltipId = useId();
  const [focused, setFocused] = useState<Element | null>(null);
  const isShown = hasContent && isOpen;

  useLayoutEffect(() => {
    if (!hasContent) setIsOpen(false);
  }, [hasContent]);

  // 스크린리더는 포커스된 요소의 설명만 읽는다. children이 props를 넘겨받지 않는 컴포넌트여도 이어지도록 DOM에서 잇는다.
  useLayoutEffect(() => {
    const wrapper = refs.domReference.current;
    if (!isShown || !wrapper) return;
    let target: Element | null = null;
    const idsOf = (element: Element) => (element.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
    const disconnect = () => {
      const rest = target ? idsOf(target).filter((id) => id !== tooltipId) : [];
      if (rest.length > 0) target?.setAttribute("aria-describedby", rest.join(" "));
      else target?.removeAttribute("aria-describedby");
    };
    const connect = () => {
      const next = focused && wrapper.contains(focused) ? focused : (wrapper.querySelector(FOCUSABLE) ?? wrapper);
      if (next !== target) disconnect();
      target = next;
      const ids = idsOf(next);
      if (!ids.includes(tooltipId)) next.setAttribute("aria-describedby", [...ids, tooltipId].join(" "));
    };
    connect();
    // 열려 있는 동안 children이 설명을 바꾸거나 요소를 갈아 끼우면 다시 잇는다.
    const observer = new MutationObserver(connect);
    observer.observe(wrapper, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-describedby", "disabled", "tabindex"] });
    return () => {
      observer.disconnect();
      disconnect();
    };
  }, [isShown, focused, tooltipId, refs]);

  const { getReferenceProps, getFloatingProps } = useInteractions([
    hover,
    focus,
    dismiss,
  ]);

  return (
    <>
      <span
        ref={refs.setReference}
        {...(hasContent
          ? getReferenceProps({
              onFocus: (event: FocusEvent) => setFocused(event.target),
              onBlur: () => setFocused(null),
            })
          : {})}
        className="inline-flex"
      >
        {children}
      </span>
      {isShown && (
        <FloatingPortal>
          <div
            {...slot("tooltip")}
            ref={refs.setFloating}
            style={floatingStyles}
            {...getFloatingProps()}
            id={tooltipId}
            role="tooltip"
            className={cn(
              "z-floating pointer-events-none rounded-tooltip bg-bg-tooltip px-2 py-1 text-xs text-fg-tooltip",
              // 문자열 툴팁은 기존 한 줄 모양을 유지하고, ReactNode(불릿 목록 등)만 줄바꿈을 허용한다.
              typeof content === "string" ? "whitespace-nowrap" : "max-w-xs",
            )}
          >
            {content}
          </div>
        </FloatingPortal>
      )}
    </>
  );
}
