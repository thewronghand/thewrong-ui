import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

export interface ChatMessageProps extends ComponentPropsWithoutRef<"li"> {
  /** 말풍선 내용. */
  children: ReactNode;
  /** 누가 보냈는지. sent는 나(오른쪽), received는 상대(왼쪽), system은 가운데 안내다. @default "received" */
  side?: "sent" | "received" | "system";
  /** 보낸 사람 이름. sent에서는 화면에 숨기고 스크린리더에만 읽힌다. */
  author?: string;
  /** 왼쪽에 보일 `Avatar`. */
  avatar?: ReactNode;
  /** 시각 글자. */
  time?: ReactNode;
  /** 말풍선 아래 상태. "읽음", "보내지 못했습니다" 등. */
  status?: ReactNode;
  /** 말풍선 아래 동작. */
  actions?: ReactNode;
  /** 바로 앞 메시지와 같은 사람이면 이름과 아바타를 숨기고 간격을 좁힌다. @default false */
  isContinued?: boolean;
  /** 긴 답변처럼 말풍선 없이 폭을 다 쓴다. received에서만 쓴다. @default false */
  isPlain?: boolean;
}

/** 말풍선의 모양. 보낸 메시지에는 말풍선 없는 모양이 없다. */
const LOOKS = {
  sent: { column: "max-w-[80%] items-end", bubble: "rounded-2xl px-3.5 py-2 rounded-br-control-mini bg-primary text-fg-on-primary" },
  received: { column: "max-w-[80%] items-start", bubble: "rounded-2xl px-3.5 py-2 rounded-bl-control-mini bg-bg-subtle text-fg-default" },
  plain: { column: "flex-1 items-stretch", bubble: "text-fg-default" },
};

/** 대화의 메시지 하나. `ChatMessageList` 안에 넣는다. */
export const ChatMessage = forwardRef<HTMLLIElement, ChatMessageProps>(
  (
    { children, side = "received", author, avatar, time, status, actions, isContinued = false, isPlain = false, className, ...props },
    ref,
  ) => {
    // 새로 도착했는지는 목록이 안다. 그려진 뒤에 `ChatMessageList`가 `data-new`를 붙인다.
    if (side === "system") {
      return (
        <li {...slot("chat-message", { side, new: false })} {...props} ref={ref} className={cn("mt-4 self-center px-4 text-center text-xs text-fg-subtle first:mt-0", className)}>
          {children}
        </li>
      );
    }
    const isSent = side === "sent";
    const receivedLook = isPlain ? "plain" : "received";
    const look = isSent ? "sent" : receivedLook;
    return (
      <li
        {...slot("chat-message", { side, new: false })}
        {...props}
        ref={ref}
        className={cn("flex min-w-0 gap-2.5 first:mt-0", isContinued ? "mt-1" : "mt-4", isSent && "flex-row-reverse", className)}
      >
        {avatar && !isSent && <div className="w-8 shrink-0">{!isContinued && avatar}</div>}
        <div className={cn("flex min-w-0 flex-col gap-1", LOOKS[look].column)}>
          {author && <span className={cn("text-xs font-medium text-fg-muted", (isSent || isContinued) && "sr-only")}>{author}</span>}
          <div
            {...slot("chat-bubble", { side, plain: look === "plain" })}
            className={cn("min-w-0 text-sm leading-relaxed wrap-break-word whitespace-pre-wrap", LOOKS[look].bubble)}
          >
            {children}
          </div>
          {(time || status || actions) && (
            <div className="flex items-center gap-2 text-xs text-fg-subtle">
              {time && <span className="tabular-nums">{time}</span>}
              {status}
              {actions}
            </div>
          )}
        </div>
      </li>
    );
  },
);

ChatMessage.displayName = "ChatMessage";
