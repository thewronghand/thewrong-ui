import { ArrowDown } from "@/components/_shared/icons";
import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { motionScale, motionSteps, runSteps } from "@/components/_shared/motion-scale";
import { slot } from "@/components/_shared/slot";
import { TypingDots } from "@/components/typing-dots";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

/** 바닥에서 이만큼(px) 안이면 맨 아래를 보고 있는 것으로 친다. */
const BOTTOM_TOLERANCE = 40;

export interface ChatMessageListProps extends ComponentPropsWithoutRef<"div"> {
  /** `ChatMessage`들. 오래된 것부터. */
  children: ReactNode;
  /** 상대가 입력 중임을 맨 아래에 알린다. @default false */
  isTyping?: boolean;
  /** @default "Typing" */
  typingLabel?: string;
  /** @default "Conversation" */
  "aria-label"?: string;
}

/**
 * 메시지가 쌓이는 스크롤 영역. 높이는 부모가 정한다.
 *
 * - 맨 아래를 보고 있으면 새 메시지와 길어지는 답변을 따라 내려간다. 위로 올려 읽는 중에는 움직이지 않고 아래로 가는 버튼을 보인다.
 * - 새 메시지는 `role="log"`로 스크린리더에 읽힌다.
 */
export const ChatMessageList = forwardRef<HTMLDivElement, ChatMessageListProps>(
  ({ children, isTyping = false, typingLabel, "aria-label": ariaLabel, className, ...props }, ref) => {
    const messages = useMessages();
    const scrollRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const isAtBottomRef = useRef(true);
    const lastScrollTopRef = useRef(0);
    const lastHeightRef = useRef(0);
    const [isAtBottom, setIsAtBottom] = useState(true);

    const scrollToBottom = useCallback((behavior: ScrollBehavior) => {
      const scroller = scrollRef.current;
      if (!scroller) return;
      scroller.scrollTo({ top: scroller.scrollHeight, behavior });
      // 스크롤 이벤트는 다음 프레임에 한 번만 온다. 그 사이 위로 올려도 올린 것으로 보도록 내려온 자리를 바로 적는다.
      if (behavior === "instant") lastScrollTopRef.current = scroller.scrollTop;
      lastHeightRef.current = scroller.clientHeight;
    }, []);

    // 끊어 내려가는 동안에만 값이 있다.
    const stopStepsRef = useRef<() => void>(undefined);
    const stopSteps = () => {
      stopStepsRef.current?.();
      stopStepsRef.current = undefined;
    };
    useEffect(() => stopSteps, []);
    /** 버튼으로 내려갈 때. 테마와 움직임 감소 설정에 따라 미끄러지거나, 끊어 내려가거나, 바로 옮긴다. */
    const glideToBottom = () => {
      const scroller = scrollRef.current;
      if (!scroller) return;
      stopSteps();
      const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const steps = isReduced ? 0 : motionSteps(scroller);
      if (steps === 0) return scrollToBottom(isReduced || motionScale(scroller) === 0 ? "instant" : "smooth");
      const from = scroller.scrollTop;
      stopStepsRef.current = runSteps(steps, (progress) => {
        // 내려가는 동안 위로 올려 읽기 시작하면 멈춘다.
        if (!isAtBottomRef.current) return stopSteps();
        // 두 높이는 반올림한 값이라 마지막 칸은 넉넉히 주고 브라우저가 실제 바닥에서 멈추게 한다.
        const bottom = scroller.scrollHeight - (progress < 1 ? scroller.clientHeight : 0);
        // 사용자가 먼저 더 내려갔으면 도로 올리지 않는다.
        scroller.scrollTo({ top: Math.max(scroller.scrollTop, from + (bottom - from) * progress), behavior: "instant" });
      }, stopSteps);
    };

    // 내용이나 영역의 높이가 바뀔 때마다 바닥을 지킨다. 한 메시지가 길어지는 스트리밍도 잡힌다.
    useEffect(() => {
      const scroller = scrollRef.current;
      const content = contentRef.current;
      if (!scroller || !content) return;
      const observer = new ResizeObserver(() => {
        // 끊어 내려가는 중에는 칸마다 바닥을 다시 재므로 맡겨 둔다. 여기서 먼저 내리면 다음 칸이 도로 올린다.
        if (isAtBottomRef.current && !stopStepsRef.current) scrollToBottom("instant");
      });
      observer.observe(content);
      observer.observe(scroller);
      return () => observer.disconnect();
    }, [scrollToBottom]);

    // 새로 도착한 메시지만 떠오른다. 테마도 알 수 있게, 도착하는 움직임이 끝날 때까지 `data-new`를 붙인다. 처음 그린 것과 위에 불러온 이전 대화는 움직이지 않는다.
    const listRef = useRef<HTMLUListElement>(null);
    const lastMessageRef = useRef<Element | null>(null);
    useLayoutEffect(() => {
      const last = listRef.current?.lastElementChild ?? null;
      const previous = lastMessageRef.current;
      lastMessageRef.current = last;
      if (!previous?.isConnected || last === previous) return;
      const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const duration = 200 * motionScale(last);
      const arrived: Element[] = [];
      for (let message = previous.nextElementSibling; message; message = message.nextElementSibling) {
        arrived.push(message);
        message.setAttribute("data-new", "");
        if (!isStill) message.animate?.([{ opacity: 0, translate: "0 12px" }, { opacity: 1, translate: "0 0" }], { duration, easing: "ease-out" });
      }
      // 떼지 않으면 숨겼다 다시 보일 때 테마의 움직임이 또 돈다. 앱이 건 끝나지 않는 움직임은 기다리지 않는다.
      for (const message of arrived) {
        const running = (message.getAnimations?.() ?? []).filter((animation) => Number.isFinite(animation.effect?.getComputedTiming().endTime));
        void Promise.allSettled(running.map((animation) => animation.finished)).then(() => message.removeAttribute("data-new"));
      }
    });

    return (
      <div {...slot("chat-message-list")} {...props} ref={ref} className={cn("relative flex min-h-0 flex-1 flex-col", className)}>
        <div
          ref={scrollRef}
          tabIndex={0}
          role="log"
          aria-label={ariaLabel ?? messages.conversation}
          onScroll={(event) => {
            const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
            // 내용이 늘어난 직후에는 바닥에서 떨어져 보인다. 위로 올렸을 때만 따라가기를 멈춘다.
            // 영역이 커지면(보낸 뒤 입력칸이 줄 때) 바닥에 있던 위치가 저절로 당겨진다. 사용자가 올린 것이 아니다.
            const isMovingUp = scrollTop < lastScrollTopRef.current && clientHeight <= lastHeightRef.current;
            lastScrollTopRef.current = scrollTop;
            lastHeightRef.current = clientHeight;
            const next =
              scrollHeight - scrollTop - clientHeight <= BOTTOM_TOLERANCE || (isAtBottomRef.current && !isMovingUp);
            isAtBottomRef.current = next;
            setIsAtBottom(next);
          }}
          className="ui-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:ring-button focus-visible:ring-inset focus-visible:ring-focus-primary"
        >
          <div ref={contentRef} className="p-4">
            <ul ref={listRef} role="list" className="flex flex-col">{children}</ul>
            {isTyping && (
              <div {...slot("chat-typing")} className="ui-motion-rise mt-4 inline-flex origin-left items-center rounded-2xl bg-bg-subtle px-3.5 py-2.5 text-fg-muted">
                <TypingDots label={typingLabel ?? messages.typing} />
              </div>
            )}
          </div>
        </div>
        {!isAtBottom && (
          <button
            {...slot("chat-scroll-button")}
            type="button"
            aria-label={messages.scrollToBottom}
            onClick={() => {
              isAtBottomRef.current = true;
              glideToBottom();
            }}
            className="ui-motion-fade absolute bottom-3 left-1/2 flex size-9 -translate-x-1/2 cursor-pointer items-center justify-center rounded-circle border border-border-subtle bg-bg-surface text-fg-default shadow-overlay outline-none hover:bg-bg-subtle focus-visible:ring-button focus-visible:ring-focus-primary"
          >
            <ArrowDown aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>
    );
  },
);

ChatMessageList.displayName = "ChatMessageList";
