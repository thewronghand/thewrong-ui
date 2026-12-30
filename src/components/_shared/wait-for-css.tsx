import { usePresence } from "motion/react";
import { useLayoutEffect, useRef, type ReactNode } from "react";

import { startLeaving } from "@/components/_shared/use-presence";

interface WaitForCssProps {
  /** 닫히는 요소. `data-closing`과 `inert`가 붙는다. */
  node: HTMLElement | null;
  /** false면 닫히는 동안에도 누름을 받는다. @default true */
  isInert?: boolean;
  children: ReactNode;
}

/**
 * motion이 자리를 옮기는 것을 감싼다. `AnimatePresence`가 motion의 움직임뿐 아니라 테마가 CSS로 적은 닫는 움직임까지 끝난 뒤에 지운다.
 * motion을 쓰지 않는 것은 `usePresence`로 충분하다.
 */
export function WaitForCss({ node, isInert, children }: WaitForCssProps) {
  const [isPresent, remove] = usePresence();
  // `remove`는 다시 그릴 때마다 새 함수다. 효과가 거기에 매이면 닫는 움직임이 그때마다 처음부터 다시 돈다.
  const latestRemove = useRef(remove);
  useLayoutEffect(() => {
    latestRemove.current = remove;
  });
  useLayoutEffect(() => {
    if (isPresent) return;
    const end = () => latestRemove.current?.();
    if (!node) return end();
    return startLeaving(node, end, { isInert });
  }, [isPresent, node, isInert]);
  return children;
}
