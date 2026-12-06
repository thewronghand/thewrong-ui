import {
  FloatingPortal,
  autoUpdate,
  flip,
  offset,
  shift,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useRole,
} from "@floating-ui/react";
import { type ReactNode, useState } from "react";

import { cn } from "@/lib/utils";

export interface TooltipProps {
  children: ReactNode;
  /**
   * 툴팁 내용. 문자열 외에 불릿 목록 같은 ReactNode도 받는다. 읽을 수 있는 텍스트를 담는다.
   * 툴팁은 포인터를 받지 않으므로 버튼·링크 같은 상호작용 요소는 넣지 않는다(필요하면 `Popover`).
   *
   * 설명 연결 제약: 열린 동안 `aria-describedby`는 children을 감싼 span에 붙는다. 포커스를 받는 것은
   * children(버튼 등)이라 스크린리더가 포커스 시 이 설명을 읽는다는 보장은 없다(문자열·ReactNode 동일).
   * 꼭 읽혀야 하는 정보는 툴팁에만 두지 말고 화면 텍스트나 children의 접근성 이름에 넣는다.
   * 후속 과제: reference props를 children 요소에 직접 붙여 포커스 대상에 설명을 연결.
   */
  content: ReactNode;
  /**
   * 여러 줄 허용. 기본(false)은 한 줄(`whitespace-nowrap`)이라 긴 내용이 줄바꿈되지 않는다.
   * true면 최대 폭(20rem) 안에서 줄바꿈하고 문자열의 `\n`도 줄바꿈으로 그린다(불릿 목록 등).
   * @default false
   */
  multiline?: boolean;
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
 * hover/focus로 뜨는 짧은 힌트에 쓴다. 기본은 한 줄이고, 불릿 목록처럼 여러 줄이 필요하면 `multiline`을 켠다
 * (최대 폭 20rem 안에서 줄바꿈). 툴팁은 포인터를 받지 않는 설명 전용이므로 안에서 클릭·선택이 필요한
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
  multiline = false,
}: TooltipProps) {
  const [isOpen, setIsOpen] = useState(false);

  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    placement: position,
    // hover/scroll 시 위치 자동 갱신.
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(6),
      // 공간 부족 시 반대편으로 flip.
      flip({ fallbackAxisSideDirection: "start" }),
      // viewport 경계로 shift, 8px 여백.
      shift({ padding: 8 }),
    ],
  });

  const hover = useHover(context, { delay: { open: delayMs, close: 0 } });
  const focus = useFocus(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "tooltip" });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    hover,
    focus,
    dismiss,
    role,
  ]);

  return (
    <>
      <span
        ref={refs.setReference}
        {...getReferenceProps()}
        className="inline-flex"
      >
        {children}
      </span>
      {isOpen && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            style={floatingStyles}
            {...getFloatingProps()}
            className={cn(
              "z-floating pointer-events-none rounded-tooltip bg-bg-tooltip px-2 py-1 text-xs text-fg-tooltip",
              multiline
                ? "max-w-xs text-left whitespace-pre-line wrap-break-word"
                : "whitespace-nowrap",
            )}
          >
            {content}
          </div>
        </FloatingPortal>
      )}
    </>
  );
}
