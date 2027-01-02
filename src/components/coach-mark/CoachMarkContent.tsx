import type { ReactNode, RefObject } from "react";

import { X } from "@/components/_shared/icons";
import { slot } from "@/components/_shared/slot";
import { IconButton } from "@/components/icon-button";
import { VisuallyHidden } from "@/components/visually-hidden";
import { useMessages } from "@/locale/context";

interface CoachMarkContentProps {
  title?: ReactNode;
  children?: ReactNode;
  /** 보이는 글과 읽는 글. */
  step: { shown: string; spoken: string } | null;
  actions?: ReactNode;
  /** 없으면 X를 그리지 않는다. */
  onClose?: () => void;
  ids: { title: string; body: string };
  titleRef: RefObject<HTMLDivElement | null>;
  textRef: RefObject<HTMLDivElement | null>;
  /** 제목과 글을 함께 담아 스크롤하는 자리. */
  bodyRef: RefObject<HTMLDivElement | null>;
  isScrollable: boolean;
}

/** 말풍선 상자의 안쪽. 글이 길면 글만 스크롤하고 단계와 X, 버튼은 늘 보인다. */
export function CoachMarkContent({ title, children, step, actions, onClose, ids, titleRef, textRef, bodyRef, isScrollable }: CoachMarkContentProps) {
  const messages = useMessages();
  return (
    <>
      <div className="flex min-h-0 items-start gap-3">
        <div
          {...slot("coach-mark-body")}
          ref={bodyRef}
          // 스크롤하는 글은 키보드로도 내릴 수 있어야 한다.
          tabIndex={isScrollable ? 0 : undefined}
          className="ui-scrollbar min-w-0 flex-1 self-stretch overflow-y-auto break-words outline-none focus-visible:ring-button focus-visible:ring-focus-primary focus-visible:ring-inset"
        >
          {title !== undefined && <div {...slot("coach-mark-title")} ref={titleRef} id={ids.title} className="mb-1 font-semibold">{title}</div>}
          <div ref={textRef} id={ids.body}>{children}</div>
        </div>
        {step && (
          <span {...slot("coach-mark-step")} className="shrink-0 text-xs leading-5 text-fg-muted tabular-nums">
            <span aria-hidden="true">{step.shown}</span>
            <VisuallyHidden>{step.spoken}</VisuallyHidden>
          </span>
        )}
        {onClose && (
          <IconButton size="mini" variant="tertiary" aria-label={messages.closeGuide} onClick={onClose} className="-mt-0.5 -mr-1">
            <X />
          </IconButton>
        )}
      </div>
      {actions && <div {...slot("coach-mark-actions")} className="mt-3 flex shrink-0 flex-wrap justify-end gap-2">{actions}</div>}
    </>
  );
}
