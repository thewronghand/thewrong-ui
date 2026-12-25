import { useId, useRef, useState, type ReactNode } from "react";

import { AnimatedHeight } from "@/components/animated-height";
import { StandardModal } from "@/components/modal";
import { StatusText } from "@/components/status-text";
import { useMessages } from "@/locale/context";

/** `useConfirm`의 `confirm()`에 넘기는 것. */
export interface ConfirmOptions {
  /** 하는 일. "프로젝트 삭제"처럼 적는다. */
  title: string;
  /** 누르면 어떻게 되는지. 글 안의 `\n`에서 줄을 바꾼다. */
  description: ReactNode;
  /** 실행 버튼의 글. "확인"보다 "삭제"나 "버리고 닫기"처럼 하는 일을 적는다. */
  confirmLabel: string;
  /** 그만두는 버튼의 글. @default "Cancel" */
  cancelLabel?: string;
  /** 실행 버튼의 색. 잃는 것이 없으면 `primary`를 준다. @default "danger" */
  variant?: "danger" | "primary";
  /**
   * 실행 버튼을 누르면 할 일. Promise를 돌려주면 끝날 때까지 버튼이 로딩으로 바뀌고 창을 닫을 수 없다.
   * 실패하면 닫지 않고 `errorMessage`를 보인다.
   */
  onConfirm?: () => void | Promise<unknown>;
  /** `onConfirm`이 실패했을 때 보일 글. 오류마다 다르게 하려면 함수를 준다. @default "That didn't work. Please try again." */
  errorMessage?: string | ((error: unknown) => string);
}

export interface ConfirmDialogProps extends ConfirmOptions {
  /** 열림 상태. */
  open: boolean;
  /** 취소, ESC, 백드롭, 닫기 버튼으로 닫거나 `onConfirm`이 끝나면 `false`로 부른다. 처리하는 동안에는 부르지 않는다. */
  onOpenChange: (open: boolean) => void;
}

/**
 * 지우거나 버리기 전에 묻는 대화상자. 열림 상태를 직접 관리할 때 쓰고, 보통은 한 줄로 부르는 `useConfirm`을 쓴다.
 *
 * - 처음 포커스는 취소에 있다. Enter를 이어서 눌러도 실행되지 않는다.
 * - 다른 모달 위에도 띄울 수 있다.
 * - 폼이나 선택지가 필요하면 `StandardModal`, 잃는 것이 없는 짧은 질문이면 `ActionToast`를 쓴다.
 *
 * @example
 * ```tsx
 * <ConfirmDialog open={isAsking} onOpenChange={setIsAsking} title="곡 삭제" description="녹음 3개도 함께 지워집니다." confirmLabel="삭제" onConfirm={() => removeSong(id)} />
 * ```
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = "danger",
  onConfirm,
  errorMessage,
}: ConfirmDialogProps) {
  const messages = useMessages();
  const descriptionId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 다시 열면 지난번의 실패를 지운다. 닫히는 동안에는 글이 사라지지 않게 둔다.
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) setError(null);
  }

  const run = async () => {
    setError(null);
    try {
      const result = onConfirm?.();
      if (result) {
        setIsPending(true);
        await result;
      }
      onOpenChange(false);
    } catch (reason) {
      setError(typeof errorMessage === "function" ? errorMessage(reason) : (errorMessage ?? messages.confirmFailed));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <StandardModal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      widthPx={440}
      initialFocus={cancelRef}
      describedBy={descriptionId}
      dismissible={!isPending}
      secondaryAction={{ label: cancelLabel ?? messages.cancel, onClick: () => onOpenChange(false), disabled: isPending, ref: cancelRef }}
      primaryAction={{ label: confirmLabel, variant, onClick: () => void run(), loading: isPending }}
    >
      <div id={descriptionId} className="text-sm break-keep whitespace-pre-line text-fg-default">{description}</div>
      <AnimatedHeight>
        <StatusText color="error" className={error ? "pt-3" : undefined}>{error}</StatusText>
      </AnimatedHeight>
    </StandardModal>
  );
}
