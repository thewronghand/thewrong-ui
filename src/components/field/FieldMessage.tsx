import { useContext, useEffect, useId, type HTMLAttributes, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { FieldContext } from "@/components/_shared/field-context";
import { AnimatedHeight } from "@/components/animated-height";

export interface FieldMessageProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  children?: ReactNode;
  /** 메시지가 나타나고 사라질 때 높이를 부드럽게 전환한다. */
  animated?: boolean;
}

/**
 * 폼 컨트롤 아래의 도움말·검증 메시지 영역.
 *
 * `Field` 안에 두면 첫 컨트롤의 `aria-describedby`로 자동 연결된다.
 * 조건부 메시지를 애니메이션하려면 컴포넌트 자체는 유지하고 children만 바꾼다.
 *
 * @example
 * ```tsx
 * <FieldMessage animated className="mt-1 text-xs text-fg-danger">
 *   {errorMessage}
 * </FieldMessage>
 * ```
 */
export function FieldMessage({
  children,
  animated = false,
  id,
  ...messageProps
}: FieldMessageProps) {
  const generatedId = useId();
  const messageId = id ?? generatedId;
  const hasMessage = Boolean(children);
  const registerMessage = useContext(FieldContext)?.registerMessage;
  useEffect(
    () => (hasMessage ? registerMessage?.(messageId) : undefined),
    [hasMessage, registerMessage, messageId],
  );

  const message = children ? <div {...slot("field-message")} {...messageProps} id={registerMessage ? messageId : id}>{children}</div> : null;

  if (!animated) return message;

  return <AnimatedHeight>{message}</AnimatedHeight>;
}
