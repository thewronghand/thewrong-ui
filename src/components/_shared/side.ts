import type { FloatingContext, Middleware, Placement, Side } from "@floating-ui/react";
import { useState } from "react";

/** 떠 있는 것이 놓인 쪽. floating-ui의 `context.placement`를 넘기면 뒤집힌 뒤의 쪽이다. */
export const sideOf = (placement: Placement): Side => placement.split("-")[0] as Side;

/**
 * 떠 있는 것에 펼친다. 놓일 쪽이 정해질 때까지 여는 움직임을 붙잡아 둔다(`component-utils.css`).
 * 붙잡지 않으면 자리가 없어 뒤집힐 것도 처음 쪽의 움직임으로 시작한다.
 */
export function useUntilPlaced({ open, isPositioned, elements: { floating } }: Pick<FloatingContext, "open" | "isPositioned" | "elements">) {
  // 닫히던 것을 다시 열면 floating-ui는 자리를 다시 재지 않아 `isPositioned`가 false로 남는다. 이미 자리를 잡은 요소는 붙잡지 않는다.
  const [placed, setPlaced] = useState<HTMLElement | null>(null);
  if (isPositioned && placed !== floating) setPlaced(floating);
  return { "data-placing": open && (!floating || placed !== floating) ? "" : undefined };
}

/** 여는 것의 가운데가 떠 있는 것의 어디에 있는지(px) 적는다. 테마가 여는 것 쪽에서 커지게 할 때 쓴다. 자리를 옮기는 미들웨어 뒤에 둔다. */
export const openerPosition: Middleware = {
  name: "opener",
  fn({ x, y, rects: { reference }, elements }) {
    elements.floating.style.setProperty("--opener-x", `${Math.round(reference.x + reference.width / 2 - x)}px`);
    elements.floating.style.setProperty("--opener-y", `${Math.round(reference.y + reference.height / 2 - y)}px`);
    return {};
  },
};
