import type { Placement, Side } from "@floating-ui/react";

/** 떠 있는 것이 놓인 쪽. floating-ui의 `context.placement`를 넘기면 뒤집힌 뒤의 쪽이다. */
export const sideOf = (placement: Placement): Side => placement.split("-")[0] as Side;
