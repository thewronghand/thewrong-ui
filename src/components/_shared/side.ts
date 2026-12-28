import type { Middleware, Placement, Side } from "@floating-ui/react";

/** 떠 있는 것이 놓인 쪽. floating-ui의 `context.placement`를 넘기면 뒤집힌 뒤의 쪽이다. */
export const sideOf = (placement: Placement): Side => placement.split("-")[0] as Side;

/** 여는 것의 가운데가 떠 있는 것의 어디에 있는지(px) 적는다. 테마가 여는 것 쪽에서 커지게 할 때 쓴다. 자리를 옮기는 미들웨어 뒤에 둔다. */
export const openerPosition: Middleware = {
  name: "opener",
  fn({ x, y, rects: { reference }, elements }) {
    elements.floating.style.setProperty("--opener-x", `${Math.round(reference.x + reference.width / 2 - x)}px`);
    elements.floating.style.setProperty("--opener-y", `${Math.round(reference.y + reference.height / 2 - y)}px`);
    return {};
  },
};
