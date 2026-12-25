import { ArrowUp, Square } from "@/components/_shared/icons";
import { forwardRef, useLayoutEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { useControllable } from "@/components/_shared/use-controllable";
import { IconButton } from "@/components/icon-button";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

const MAX_INPUT_HEIGHT = 200;

export interface ChatComposerProps
  extends Omit<ComponentPropsWithoutRef<"textarea">, "value" | "defaultValue" | "onChange" | "onSubmit" | "rows"> {
  /** 치고 있는 글(제어). */
  value?: string;
  /** @default "" */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 보내기. 앞뒤 공백을 뺀 글을 받는다. 비제어면 보낸 뒤 입력칸을 비운다. */
  onSend: (text: string) => void;
  /** 답변을 받는 중. 보내기 대신 멈춤 버튼을 보이고 Enter로 보내지 않는다. 글은 계속 칠 수 있다. @default false */
  isResponding?: boolean;
  /** 멈춤 버튼을 누르면 부른다. */
  onStop?: () => void;
  /** 글 없이도 보낼 수 있다. 첨부 파일만 보낼 때 켠다. @default false */
  isEmptyAllowed?: boolean;
  /** 입력칸 위. 첨부 목록 등. */
  attachments?: ReactNode;
  /** 왼쪽 아래 버튼들. 첨부 버튼 등. */
  actions?: ReactNode;
  /** @default "Message" */
  "aria-label"?: string;
}

/**
 * 메시지를 쓰고 보내는 입력칸. 글이 길어지면 200px까지 늘어난 뒤 안에서 스크롤한다.
 *
 * - Enter로 보내고 Shift+Enter로 줄을 바꾼다. 한글 조합 중의 Enter로는 보내지 않는다.
 * - 터치 기기에서는 Enter가 줄바꿈이고 버튼으로 보낸다.
 */
export const ChatComposer = forwardRef<HTMLTextAreaElement, ChatComposerProps>(
  (
    {
      value,
      defaultValue = "",
      onValueChange,
      onSend,
      isResponding = false,
      onStop,
      isEmptyAllowed = false,
      attachments,
      actions,
      disabled = false,
      placeholder,
      "aria-label": ariaLabel,
      className,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const messages = useMessages();
    const [text, setText] = useControllable(value, defaultValue, onValueChange);
    const inputRef = useRef<HTMLTextAreaElement | null>(null);
    const canSend = !disabled && !isResponding && (isEmptyAllowed || text.trim() !== "");

    useLayoutEffect(() => {
      const input = inputRef.current;
      const box = input?.parentElement;
      if (!input || !box) return;
      // 재는 동안 상자가 잠깐 줄면 Safari에서 위의 대화가 밀려 올라간다.
      box.style.minHeight = `${box.offsetHeight}px`;
      input.style.height = "auto";
      input.style.height = `${Math.min(input.scrollHeight, MAX_INPUT_HEIGHT)}px`;
      box.style.minHeight = "";
    }, [text]);

    const send = () => {
      if (!canSend) return;
      onSend(text.trim());
      if (value === undefined) setText("");
      inputRef.current?.focus();
    };

    return (
      <div
        {...slot("chat-composer", { disabled })}
        className={cn(
          "flex w-full min-w-0 flex-col gap-2 rounded-2xl border border-border-subtle bg-bg-surface p-2 transition-colors focus-within:border-border-primary",
          disabled && "bg-bg-disabled",
          className,
        )}
      >
        {attachments && <div className="px-1 pt-1">{attachments}</div>}
        <textarea
          {...props}
          ref={(node) => {
            inputRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          rows={1}
          aria-label={ariaLabel ?? messages.message}
          placeholder={placeholder ?? messages.messagePlaceholder}
          disabled={disabled}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented || event.key !== "Enter" || event.shiftKey) return;
            // Safari는 조합을 끝내는 Enter에 isComposing=false, keyCode=229를 준다.
            if (event.nativeEvent.isComposing || event.keyCode === 229) return;
            if (window.matchMedia("(pointer: coarse)").matches) return;
            event.preventDefault();
            send();
          }}
          className="w-full resize-none bg-transparent px-2 pt-1.5 text-base text-fg-default outline-hidden placeholder:text-fg-subtle disabled:cursor-not-allowed sm:text-sm"
        />
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1">{actions}</div>
          {isResponding && onStop ? (
            <IconButton aria-label={messages.stop} variant="primary" appearance="filled" size="small" shape="circle" onClick={onStop}>
              <Square className="fill-current" />
            </IconButton>
          ) : (
            <IconButton aria-label={messages.send} variant="primary" appearance="filled" size="small" shape="circle" disabled={!canSend} onClick={send}>
              <ArrowUp />
            </IconButton>
          )}
        </div>
      </div>
    );
  },
);

ChatComposer.displayName = "ChatComposer";
