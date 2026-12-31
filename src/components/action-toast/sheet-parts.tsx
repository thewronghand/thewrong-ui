import type { ReactNode, Ref } from "react";

import { CircleX, Info, TriangleAlert } from "@/components/_shared/icons";
import { slot } from "@/components/_shared/slot";
import { Button } from "@/components/button";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import type { ActionToastButton, ActionToastTone } from "./types";

/** 화면에 맞춘 시트의 크기. 모바일에서는 글자, 아이콘, 버튼, 여백이 한 단계 작다. */
export interface SheetSize {
  icon: string;
  text: string;
  gap: string;
  /** 한 줄로 놓을 때의 여백. */
  rowPadding: string;
  /** 위아래로 쌓을 때의 여백. */
  stackPadding: string;
  control: "mini" | "small";
}

const TONE_ICON_CLASSES: Record<ActionToastTone, string> = {
  warning: "text-toast-tone-warning",
  info: "text-toast-tone-info",
  danger: "text-toast-tone-danger",
};

export function ToneIcon({ tone, size }: { tone: ActionToastTone; size: SheetSize }) {
  const Icon = tone === "info" ? Info : TriangleAlert;
  return <Icon className={cn(size.icon, "shrink-0", TONE_ICON_CLASSES[tone])} strokeWidth={2} aria-hidden />;
}

interface SheetMessageProps {
  id?: string;
  textRef?: Ref<HTMLDivElement>;
  size: SheetSize;
  className?: string;
  children: ReactNode;
}

/** 본문 글자. 줄 수를 재는 칸과 보이는 칸의 모양이 갈라지지 않게 함께 쓴다. */
export function SheetMessage({ id, textRef, size, className = "min-w-0 flex-1", children }: SheetMessageProps) {
  return (
    <div ref={textRef} id={id} className={`${className} ${size.text} leading-relaxed whitespace-pre-line break-keep wrap-break-word`}>
      {children}
    </div>
  );
}

interface SheetActionsProps {
  actions: ActionToastButton[];
  size: SheetSize;
  className: string;
  /** 비우면 누를 수 없고 자리만 차지한다. 메시지에 남는 폭을 잴 때 쓴다. */
  onAction?: (action: ActionToastButton) => void;
}

export function SheetActions({ actions, size, className, onAction }: SheetActionsProps) {
  if (actions.length === 0) return null;
  return (
    <div className={className}>
      {actions.map((action, index) => (
        <Button
          key={index}
          variant={action.variant}
          appearance={action.appearance}
          size={action.size ?? size.control}
          leadingIcon={action.leadingIcon}
          trailingIcon={action.trailingIcon}
          aria-label={action.ariaLabel}
          {...(onAction
            ? { disabled: action.disabled, onClick: () => onAction(action), className: getActionClasses(action.variant) }
            : { tabIndex: -1 })}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}

/** 어두운 시트 위에서 tertiary 버튼은 전용 배경으로, 포커스 링은 글자색으로 구분한다. */
function getActionClasses(variant: ActionToastButton["variant"]) {
  return cn(
    "focus-visible:ring-fg-toast",
    variant === "tertiary" &&
      "bg-bg-toast-tertiary hover:bg-bg-toast-tertiary-hover active:bg-bg-toast-tertiary-active text-fg-toast",
  );
}

export function CloseButton({ size, onClose }: { size: SheetSize; onClose: () => void }) {
  const messages = useMessages();
  return (
    <button
      {...slot("action-toast-close")}
      type="button"
      onClick={onClose}
      className="ml-1 shrink-0 text-fg-toast-muted hover:text-fg-toast-hover transition-colors cursor-pointer"
      aria-label={messages.close}
    >
      <CircleX className={size.icon} fill="currentColor" stroke="var(--color-bg-toast)" strokeWidth={2} />
    </button>
  );
}
