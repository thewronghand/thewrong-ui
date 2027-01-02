import { autoUpdate, detectOverflow, getOverflowAncestors, useFloating, type Middleware, type MiddlewareState, type Side, type SideObject } from "@floating-ui/react";
import { useLayoutEffect, useRef, useState, type RefObject } from "react";

import { openerPosition } from "@/components/_shared/side";
import { watchTheme } from "@/components/_shared/use-motion-track";

import { placeArrow, placeBubble, RING_OUTSET, type Box } from "./place";
import { readEdge, type Edge } from "./read-edge";

/** 말풍선과 함께 자리를 잡는 요소. */
export interface CoachParts {
  ring: RefObject<HTMLDivElement | null>;
  panel: RefObject<HTMLDivElement | null>;
  /** 글이 길면 스크롤하는 자리. */
  body: RefObject<HTMLDivElement | null>;
}

export interface CoachPlacement {
  /** 이 자리를 잴 때의 대상의 번호(`getTargetId`). 대상을 막 바꾼 뒤에는 앞의 대상의 것이다. */
  targetId: number;
  side: Side;
  /** 대상이 하나도 보이지 않는다. 스크롤해 가려졌거나, 그려지지 않는다. */
  isTargetHidden: boolean;
  /** 꼬리의 가운데. 꼬리 없이 뜨면 null이다. */
  arrow: number | null;
  isScrollable: boolean;
  edge: Edge;
}

const targetIds = new WeakMap<object, number>();
let targetCount = 0;
/** 요소마다 하나인 번호. floating-ui가 자리를 깊게 견주므로 요소를 그대로 넣을 수 없다. */
export function getTargetId(target: object): number {
  const id = targetIds.get(target) ?? (targetCount += 1);
  targetIds.set(target, id);
  return id;
}

interface TargetBoxes {
  screen: Box;
  /** 대상의 보이는 부분. 스크롤 영역이 자른 곳은 뺀다. */
  visible: Box;
  /** 강조 테두리의 자리. 화면 끝에 붙은 대상에서도 네 변이 다 보이게 화면 안에 둔다. */
  ring: Box;
}

async function measureTarget(state: MiddlewareState): Promise<TargetBoxes> {
  const { x: left, y: top, width, height } = state.rects.reference;
  const target = { left, top, right: left + width, bottom: top + height };
  // 넘친 만큼이 양수고, 남은 자리가 음수다.
  const shrink = (by: SideObject): Box => ({ left: target.left + by.left, top: target.top + by.top, right: target.right - by.right, bottom: target.bottom - by.bottom });
  const perSide = (read: (side: Side) => number): SideObject => ({ top: read("top"), right: read("right"), bottom: read("bottom"), left: read("left") });
  const cut = await detectOverflow(state, { elementContext: "reference" });
  const overScreen = await detectOverflow(state, { elementContext: "reference", boundary: [] });
  return {
    screen: shrink(overScreen),
    visible: shrink(perSide((side) => Math.max(0, cut[side]))),
    ring: shrink(perSide((side) => Math.max(Math.max(0, cut[side]) - RING_OUTSET, overScreen[side]))),
  };
}

const isEmpty = ({ left, top, right, bottom }: Box) => right <= left || bottom <= top;
/** `visibility: hidden`은 자리를 차지한 채 보이지 않는다. */
const isPainted = (target: unknown) => !(target instanceof Element) || getComputedStyle(target).visibility === "visible";

function drawRing(ring: HTMLElement | null, { left, top, right, bottom }: Box) {
  if (!ring) return;
  Object.assign(ring.style, { left: `${left}px`, top: `${top}px`, width: `${Math.max(0, right - left)}px`, height: `${Math.max(0, bottom - top)}px` });
}

/** 여닫거나 테마가 바뀌며 움직이는 동안의 색은 쉴 때의 색이 아니므로 앞서 읽은 것을 쓴다. */
function createEdgeReader(): (panel: HTMLElement) => Edge {
  let last: Edge | undefined;
  return (panel) => {
    const isMoving = (panel.getAnimations?.() ?? []).some(({ playState }) => playState === "running");
    if (!last || !isMoving) last = readEdge(panel);
    return last;
  };
}

/** 말풍선의 자리를 고르고, 같은 순간에 강조 테두리를 대상에 맞춘다. 따로 재면 스크롤하는 동안 둘이 어긋난다. */
function createCoachMiddleware({ ring, panel, body }: CoachParts): Middleware {
  const getEdge = createEdgeReader();
  return {
    name: "coach",
    async fn(state) {
      const boxes = await measureTarget(state);
      if (!panel.current || !body.current) return {};
      const { width, height } = state.rects.floating;
      // 낮춰 둔 상자도 줄이기 전의 높이로 재야, 자리가 다시 나면 돌아온다.
      const size = { width, height: height + body.current.scrollHeight - body.current.clientHeight };
      const place = placeBubble({ screen: boxes.screen, target: boxes.visible, size, side: state.initialPlacement as Side });
      const edge = getEdge(panel.current);
      const shown = { width, height: Math.min(size.height, place.maxHeight) };
      drawRing(ring.current, boxes.ring);
      panel.current.style.maxHeight = `${Math.floor(place.maxHeight)}px`;
      const data: CoachPlacement = {
        targetId: getTargetId(state.elements.reference),
        side: place.side,
        isTargetHidden: isEmpty(boxes.visible) || !isPainted(state.elements.reference),
        arrow: placeArrow(place, boxes.visible, shown, edge.radius),
        isScrollable: size.height > place.maxHeight + 1,
        edge,
      };
      return { x: Math.round(place.x), y: Math.round(place.y), data };
    },
  };
}

/**
 * 장면마다 대상과 대상을 자르는 영역의 자리를 견주어 달라지면 알린다.
 * 여는 모달처럼 transform으로 움직이거나, 감싼 영역만 접히거나, `visibility`만 바뀌는 것은 스크롤이나 크기 변화로 알 수 없다.
 */
function watchFrames(target: Element, onChange: () => void) {
  const boxes = [target, ...getOverflowAncestors(target).filter((item) => item instanceof Element)];
  const measure = (item: Element) => {
    const { x, y, width, height } = item.getBoundingClientRect();
    return [x, y, width, height].join(",");
  };
  const read = () => [isPainted(target), ...boxes.map(measure)].join(" ");
  let last = read();
  let frame = requestAnimationFrame(function look() {
    const now = read();
    if (now !== last) onChange();
    last = now;
    frame = requestAnimationFrame(look);
  });
  return () => cancelAnimationFrame(frame);
}

/** 대상과 테마가 바뀌는 것을 지켜보며 자리를 다시 잡는다. */
function follow(panel: CoachParts["panel"], reference: Parameters<typeof autoUpdate>[0], floating: HTMLElement, update: () => void) {
  const stopMoving = autoUpdate(reference, floating, update);
  const stopFrames = reference instanceof Element ? watchFrames(reference, update) : undefined;
  const handleTheme = () => {
    update();
    void Promise.allSettled((panel.current?.getAnimations?.() ?? []).map((animation) => animation.finished)).then(update);
  };
  const stopTheme = watchTheme(handleTheme);
  // `ThemeScope`로 감싼 화면에서는 포털 안의 요소가 테마를 가진다.
  const scope = new MutationObserver(handleTheme);
  if (floating.parentElement) scope.observe(floating.parentElement, { attributeFilter: ["data-theme", "class"] });
  return () => {
    stopMoving();
    stopFrames?.();
    stopTheme();
    scope.disconnect();
  };
}

export function useCoachPosition(target: HTMLElement | null, { open, placement }: { open: boolean; placement: Side }) {
  const ring = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [middleware] = useState(() => [createCoachMiddleware({ ring, panel, body }), openerPosition]);
  const floating = useFloating<HTMLElement>({
    open,
    placement,
    whileElementsMounted: (reference, node, update) => follow(panel, reference, node, update),
    middleware,
  });
  // `elements.reference`로 주면 floating-ui가 처음 받은 요소를 붙들어, 대상을 바꿔도 옮겨 가지 않는다.
  const { setReference } = floating.refs;
  useLayoutEffect(() => setReference(target), [setReference, target]);
  const placed: CoachPlacement | undefined = floating.middlewareData.coach;
  return { ...floating, placed, parts: { ring, panel, body } };
}
