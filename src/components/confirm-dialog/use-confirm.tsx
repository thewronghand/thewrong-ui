import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { createAwaitableOverlayController } from "@/hooks/awaitableOverlayController";
import { ConfirmDialog, type ConfirmOptions } from "./ConfirmDialog";

export interface ConfirmHandle {
  /**
   * 묻고 답을 기다린다. 실행하면 `true`, 그만두면 `false`다. `onConfirm`을 주면 그 일이 끝난 뒤에 `true`가 된다.
   * 이미 묻고 있거나 이 훅을 쓰는 컴포넌트가 사라졌으면 묻지 않고 바로 `false`를 돌려준다.
   */
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  /** 묻던 것을 거둔다. 물을 이유가 사라졌을 때 부르며 답은 `false`가 된다. `onConfirm`을 처리하는 동안에는 아무 일도 하지 않는다. */
  cancel: () => void;
  /** 지금 묻고 있는지. */
  isOpen: boolean;
  /** 화면 어딘가에 그려 둔다. 누를 수 있는 행이나 카드 안에 두면 창을 누른 것이 그 행에도 전해지므로 바깥에 둔다. */
  dialog: ReactNode;
}

/**
 * 지우거나 버리기 전에 한 줄로 묻는다. `dialog`를 한 번 그려 두고 `confirm()`의 답을 기다린다.
 * 이 훅을 쓰는 컴포넌트가 사라지면 묻던 것은 `false`로 끝난다. 이미 `onConfirm`을 처리하던 중이면 그 결과를 따른다.
 *
 * @example
 * ```tsx
 * const { confirm, dialog } = useConfirm();
 * const close = async () => {
 *   if (isDirty && !(await confirm({ title: "편집기 닫기", description: "저장하지 않은 가사가 사라집니다.", confirmLabel: "버리고 닫기" }))) return;
 *   onClose();
 * };
 * return <>{dialog}<Button onClick={close}>닫기</Button></>;
 * ```
 */
export function useConfirm(): ConfirmHandle {
  const [request, setRequest] = useState<{ id: number; options: ConfirmOptions } | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [controller] = useState(() => createAwaitableOverlayController<void>());
  /** 묻는 중(asking), `onConfirm`을 처리하는 중(running), 실행하기로 함(confirmed). */
  const phase = useRef<"idle" | "asking" | "running" | "confirmed">("idle");
  const isUnmounted = useRef(false);

  const close = useCallback(() => {
    const isConfirmed = phase.current === "confirmed";
    phase.current = "idle";
    setIsOpen(false);
    controller.settle(isConfirmed ? { type: "confirm", value: undefined } : { type: "cancel" });
  }, [controller]);
  const cancel = useCallback(() => {
    if (phase.current === "asking") close();
  }, [close]);

  useEffect(() => {
    isUnmounted.current = false;
    return () => {
      isUnmounted.current = true;
      cancel();
    };
  }, [cancel]);

  const confirm = useCallback(
    async (options: ConfirmOptions) => {
      // 다른 일을 기다리는 사이에 컴포넌트가 사라졌으면 물을 창이 없다.
      if (phase.current !== "idle" || isUnmounted.current) return false;
      phase.current = "asking";
      setRequest((previous) => ({ id: (previous?.id ?? 0) + 1, options }));
      setIsOpen(true);
      return (await controller.open()).type === "confirm";
    },
    [controller],
  );

  const run = () => {
    const result = request?.options.onConfirm?.();
    if (!result) {
      phase.current = "confirmed";
      return;
    }
    phase.current = "running";
    return result.then(
      () => {
        phase.current = "confirmed";
      },
      (error: unknown) => {
        phase.current = "asking";
        // 다시 시도할 창이 없으면 답을 기다리게 두지 않는다.
        if (isUnmounted.current) close();
        throw error;
      },
    );
  };

  // 물을 때마다 새로 만든다. 이어서 물어도 앞 창의 실행 버튼에 있던 포커스가 취소로 돌아온다.
  const dialog = request && <ConfirmDialog key={request.id} {...request.options} open={isOpen} onOpenChange={close} onConfirm={run} />;
  return { confirm, cancel, isOpen, dialog };
}
