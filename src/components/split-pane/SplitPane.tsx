import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

import { motionSteps } from "@/components/_shared/motion-scale";
import { slot } from "@/components/_shared/slot";
import { useControllable } from "@/components/_shared/use-controllable";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

/** 이보다 적게 움직인 것은 누르다가 흔들린 것으로 본다. */
const DRAG_THRESHOLD = 3;
const KEY_STEP = 16;
const LARGE_KEY_STEP = 64;

export interface SplitPaneProps extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** 크기를 바꾸는 칸. 비우면(`null`, `false`) 경계도 사라지고 본문이 전체를 채운다. 본문은 다시 만들지 않는다. */
  panel: ReactNode;
  /** 남은 자리를 채우는 본문. 안에 `SplitPane`을 또 넣으면 더 나눌 수 있다. */
  children: ReactNode;
  /** `horizontal`은 옆으로, `vertical`은 위아래로 나눈다. @default "horizontal" */
  orientation?: "horizontal" | "vertical";
  /** 크기를 바꾸는 칸의 자리. `start`는 왼쪽이나 위, `end`는 오른쪽이나 아래다. @default "start" */
  panelSide?: "start" | "end";
  /** 칸의 크기(px, 제어). 자리가 모자라면 화면에서만 줄여 그리고, 이 값은 그대로 둔다. */
  panelSize?: number;
  /** 처음 크기(px). 경계를 두 번 누르거나 Enter를 누르면 이 크기로 돌아온다. 최소와 최대를 넘으면 그 안으로 맞춘다. @default 280 */
  defaultPanelSize?: number;
  /** 끄는 동안 크기가 바뀔 때마다 부른다. */
  onPanelSizeChange?: (size: number) => void;
  /** 손을 뗐을 때, 키보드로 옮겼을 때, 처음 크기로 되돌렸을 때 한 번 부른다. 저장은 여기서 한다. */
  onPanelSizeCommit?: (size: number) => void;
  /** 칸의 최소 크기(px). @default 160 */
  minPanelSize?: number;
  /** 칸의 최대 크기(px). 생략하면 본문의 최소 크기만 남기고 늘어난다. */
  maxPanelSize?: number;
  /** 본문에 남길 최소 크기(px). 칸의 최소 크기까지 지킬 수 없을 만큼 좁으면 본문이 더 줄어든다. @default 160 */
  minMainSize?: number;
  /** 경계의 이름. 스크린리더가 읽는다. 무엇의 크기인지 적는다. @default "Resize" */
  handleLabel?: string;
}

/**
 * 경계를 끌어 크기를 바꾸는 두 칸. 편집기의 옆 패널이나 아래 타임라인처럼 사용자가 자리를 나누는 화면에 쓴다.
 *
 * - **부모에 높이가 있어야 한다.** 부모를 꽉 채우고 두 칸이 따로 스크롤된다. 높이가 없으면 내용만큼만 커진다.
 * - **크기는 px로 정한다.** 창이 넓어져도 옆 패널은 그대로이고 본문이 늘어난다. 비율로 나누려면 `Grid`를 쓴다.
 * - **키보드**: 경계에서 화살표로 16px, Shift와 함께 64px 옮긴다. Home과 End는 최소와 최대, Enter는 처음 크기다.
 * - **기억하기**: `onPanelSizeCommit`에서 저장하고 `panelSize`로 돌려준다. 저장한 값이 없으면 `undefined`로 둔다.
 *   끄는 동안에는 `panelSize`가 그대로여도 경계가 포인터를 따라가고, 놓으면 `panelSize`를 따른다.
 * - 끊어 움직이는 테마(`--motion-steps`)에서는 16px씩 끊어져 끌린다.
 *
 * @example
 * ```tsx
 * <SplitPane panel={<Inspector />} panelSide="end" defaultPanelSize={320} minPanelSize={260} maxPanelSize={560} handleLabel="인스펙터 폭 조절">
 *   <Editor />
 * </SplitPane>
 * ```
 */
export const SplitPane = forwardRef<HTMLDivElement, SplitPaneProps>(function SplitPane(
  {
    panel,
    children,
    orientation = "horizontal",
    panelSide = "start",
    panelSize,
    defaultPanelSize = 280,
    onPanelSizeChange,
    onPanelSizeCommit,
    minPanelSize = 160,
    maxPanelSize = Infinity,
    minMainSize = 160,
    handleLabel,
    className,
    ...props
  },
  ref,
) {
  const messages = useMessages();
  const initialSize = Math.max(minPanelSize, Math.min(defaultPanelSize, maxPanelSize));
  const [settledSize, setSize] = useControllable(panelSize, initialSize, onPanelSizeChange);
  /** 끄는 동안의 크기. `panelSize`를 놓은 뒤에만 바꾸는 앱에서도 경계가 포인터를 따라간다. */
  const [draftSize, setDraftSize] = useState<number | null>(null);
  const size = draftSize ?? settledSize;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ pointer: number; from: number; size: number; start: number; latest: number; moved: boolean; changed: boolean } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  /** 전체 크기와 경계의 두께. 재기 전에는 null이다. */
  const [box, setBox] = useState<{ total: number; handle: number } | null>(null);

  const isHorizontal = orientation === "horizontal";
  const hasPanel = panel !== null && panel !== undefined && panel !== false;
  const limit = Math.max(minPanelSize, Math.min(maxPanelSize, box ? box.total - box.handle - minMainSize : Infinity));
  const clamp = (value: number) => Math.round(Math.max(minPanelSize, Math.min(value, limit)));
  const shown = clamp(size);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const handle = handleRef.current;
    if (!root || !handle) return;
    const read = () => {
      const { paddingLeft, paddingRight, paddingTop, paddingBottom } = getComputedStyle(root);
      const [total, thickness] = isHorizontal
        ? [root.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight), handle.offsetWidth]
        : [root.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom), handle.offsetHeight];
      setBox((previous) => (previous?.total === total && previous.handle === thickness ? previous : { total, handle: thickness }));
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(root);
    observer.observe(handle);
    return () => observer.disconnect();
  }, [isHorizontal, hasPanel]);

  // 끄는 중에 칸이 사라지면 손을 떼는 신호가 오지 않는다.
  useEffect(() => {
    if (hasPanel) return;
    drag.current = null;
    setIsDragging(false);
    setDraftSize(null);
  }, [hasPanel]);

  // Safari는 선택할 수 없는 경계에서 끌기 시작해도 지나간 글자를 선택한다.
  useEffect(() => {
    if (!isDragging) return;
    const preventSelection = (event: Event) => event.preventDefault();
    document.addEventListener("selectstart", preventSelection);
    return () => document.removeEventListener("selectstart", preventSelection);
  }, [isDragging]);

  const setRoot = useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  /** 오른쪽이나 아래로 갈 때 칸이 커지면 1, 작아지면 -1. */
  const direction = () => {
    const isReversed = isHorizontal && rootRef.current !== null && getComputedStyle(rootRef.current).direction === "rtl";
    return (panelSide === "start") === isReversed ? -1 : 1;
  };
  const position = (event: PointerEvent) => (isHorizontal ? event.clientX : event.clientY);
  const commit = (next: number) => {
    setSize(next);
    onPanelSizeCommit?.(next);
  };
  const reset = () => {
    if (size !== initialSize) commit(initialSize);
  };

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointer: event.pointerId, from: position(event), size, start: shown, latest: shown, moved: false, changed: false };
    setIsDragging(true);
  };
  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    const root = rootRef.current;
    if (!state || !root || state.pointer !== event.pointerId) return;
    // 확대되거나 축소되어 그려진 화면에서도 경계가 포인터를 따라간다.
    const rect = root.getBoundingClientRect();
    const scale = (isHorizontal ? rect.width / root.offsetWidth : rect.height / root.offsetHeight) || 1;
    const distance = ((position(event) - state.from) / scale) * direction();
    if (!state.moved && Math.abs(distance) < DRAG_THRESHOLD) return;
    state.moved = true;
    const next = clamp(state.start + (motionSteps(root) > 0 ? Math.round(distance / KEY_STEP) * KEY_STEP : distance));
    if (next === state.latest) return;
    state.latest = next;
    state.changed = true;
    setDraftSize(next);
    setSize(next);
  };
  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state || state.pointer !== event.pointerId) return;
    drag.current = null;
    setIsDragging(false);
    setDraftSize(null);
    // 제자리에 놓았으면 저장하지 않고 끌기 전의 크기로 되돌린다. 창이 좁아 줄여 그린 크기가 정한 크기를 덮지 않는다.
    if (state.latest !== state.start) onPanelSizeCommit?.(state.latest);
    else if (state.changed) setSize(state.size);
  };
  const pressKey = (event: KeyboardEvent<HTMLDivElement>) => {
    // 뒤로 가기 같은 브라우저 단축키는 넘긴다.
    if (drag.current || event.altKey || event.ctrlKey || event.metaKey) return;
    const step = (event.shiftKey ? LARGE_KEY_STEP : KEY_STEP) * direction();
    const [back, forward] = isHorizontal ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
    const targets: Partial<Record<string, number>> = { [back]: shown - step, [forward]: shown + step, Home: minPanelSize, End: limit };
    const target = targets[event.key];
    if (target === undefined && event.key !== "Enter") return;
    event.preventDefault();
    if (target === undefined) reset();
    // 끝에 닿아 그대로면 저장하지 않는다.
    else if (clamp(target) !== shown) commit(clamp(target));
  };

  // 화면에서 줄이는 일은 CSS가 한다. 재기 전의 첫 화면과 서버에서도 넘치지 않는다.
  const cap = `min(${Number.isFinite(maxPanelSize) ? `${maxPanelSize}px` : "100%"}, 100% - ${minMainSize + (box?.handle ?? 1)}px)`;
  const main = (
    <div key="main" {...slot("split-pane-main")} className="ui-scrollbar min-h-0 min-w-0 flex-1 overflow-auto">
      {children}
    </div>
  );
  const parts = hasPanel
    ? [
        <div
          key="panel"
          {...slot("split-pane-panel")}
          style={isHorizontal ? { width: size, minWidth: minPanelSize, maxWidth: cap } : { height: size, minHeight: minPanelSize, maxHeight: cap }}
          className={cn(
            "ui-scrollbar shrink-0 overflow-auto",
            isHorizontal ? "min-h-0" : "min-w-0",
            !isDragging && "transition-[width,height] duration-(--duration-fast) ease-control motion-reduce:transition-none",
          )}
        >
          {panel}
        </div>,
        <div
          key="handle"
          {...slot("split-pane-handle", { orientation, dragging: isDragging })}
          ref={handleRef}
          role="separator"
          tabIndex={0}
          aria-label={handleLabel ?? messages.resize}
          aria-orientation={isHorizontal ? "vertical" : "horizontal"}
          aria-valuenow={shown}
          aria-valuemin={minPanelSize}
          aria-valuemax={Number.isFinite(limit) ? Math.round(limit) : shown}
          aria-valuetext={`${shown}px`}
          style={{ "--split-pane-size": `${shown}px` } as CSSProperties}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onDoubleClick={reset}
          onKeyDown={pressKey}
          className={cn(
            "relative z-10 shrink-0 touch-none bg-border-subtle outline-none select-none",
            // 선은 가늘게 그리고, 잡는 자리만 넓힌다. 손가락으로 쓰는 기기에서는 더 넓힌다.
            "before:absolute before:content-['']",
            "after:absolute after:bg-primary-indicator after:opacity-0 after:transition-opacity after:duration-control after:content-['']",
            "hover:after:opacity-60 focus-visible:after:bg-focus-primary focus-visible:after:opacity-100 data-dragging:after:opacity-100",
            isHorizontal
              ? "w-px cursor-col-resize before:inset-y-0 before:-inset-x-[3px] after:inset-y-0 after:-inset-x-px pointer-coarse:before:-inset-x-3"
              : "h-px cursor-row-resize before:inset-x-0 before:-inset-y-[3px] after:inset-x-0 after:-inset-y-px pointer-coarse:before:-inset-y-3",
          )}
        />,
        main,
      ]
    : [main];

  return (
    <div
      {...slot("split-pane", { orientation })}
      {...props}
      ref={setRoot}
      className={cn("flex size-full min-h-0 min-w-0 overflow-hidden", isHorizontal ? "flex-row" : "flex-col", className)}
    >
      {panelSide === "start" ? parts : parts.reverse()}
    </div>
  );
});
