import type { Side } from "@floating-ui/react";
import type { CSSProperties, HTMLAttributes, ReactNode, RefCallback, RefObject } from "react";

import { FloatingPortal } from "@/components/_shared/floating-portal";
import { inertProps } from "@/components/_shared/inert";
import { slot } from "@/components/_shared/slot";
import { Splash } from "@/components/_shared/splash";
import { cn } from "@/lib/utils";

import { CoachMarkArrow } from "./CoachMarkArrow";
import type { CoachParts, CoachPlacement } from "./use-coach-position";

/** 상자가 꼬리 쪽에 붙은 채 커지게 한다. 가운데에서 커지면 움직이는 동안 꼬리가 상자에서 떨어진다. */
const ORIGIN_CLASS: Record<Side, string> = { top: "origin-bottom", bottom: "origin-top", left: "origin-right", right: "origin-left" };
/** 상자(`ui-motion-pop`)와 같은 시간에 사라진다. 더 길면 상자가 지워질 때 도중에 끊긴다. */
const FADE_WITH_PANEL: Record<string, string> = { "--fade-out": "calc(100ms * var(--motion-scale)) var(--ease-control)" };
/** 대상이 연 목록이 위에 오도록 떠 있는 패널보다 한 층 아래에 둔다. */
const BELOW_PANELS: CSSProperties = { zIndex: "calc(var(--z-floating) - 1)" };

interface CoachMarkLayerProps {
  isOpen: boolean;
  /** 대상이 보이지 않아 그리지 않는지. */
  isOut: boolean;
  /** 단계를 넘겨 새 대상이 오는 중인지. 그리지 않아도 포커스는 남긴다. */
  isArriving: boolean;
  handlers: Pick<HTMLAttributes<HTMLElement>, "onFocus" | "onBlur" | "onKeyDown">;
  /** 대상이 떠 있는 패널 안에 있는지. 그 패널 위에 떠야 하므로 층을 낮추지 않는다. */
  isInPanel: boolean;
  placed: CoachPlacement | undefined;
  side: Side;
  parts: CoachParts;
  floating: { ref: (node: HTMLElement | null) => void; element: RefObject<HTMLElement | null>; style: CSSProperties };
  presenceRef: RefCallback<HTMLElement>;
  /** 놓일 자리가 정해질 때까지 여는 움직임을 붙잡는 속성. 셋이 함께 나타나게 모두에 붙인다. */
  untilPlaced: { "data-placing": string | undefined };
  /** 이름이나 이름을 적은 요소. */
  naming: { "aria-label"?: string; "aria-labelledby"?: string; "aria-describedby": string };
  className?: string;
  children: ReactNode;
}

/** 강조 테두리와 말풍선. 꼬리는 상자에 마스크를 거는 테마에서 잘리지 않게 상자의 형제로 둔다. */
export function CoachMarkLayer({ isOpen, isOut, isArriving, handlers, isInPanel, placed, side, parts, floating, presenceRef, untilPlaced, naming, className, children }: CoachMarkLayerProps) {
  const hiding: CSSProperties = isArriving ? { opacity: 0, pointerEvents: "none" } : { visibility: "hidden" };
  const layer: CSSProperties = { ...(!isInPanel && BELOW_PANELS), ...(isOut && hiding) };
  return (
    // 층이 바뀌면 포털을 새로 만들어, 그 사이에 열린 패널보다 뒤에 놓이게 한다.
    <FloatingPortal key={isInPanel ? "panel" : "page"}>
      <div
        {...slot("coach-mark-ring")}
        {...untilPlaced}
        data-closing={isOpen ? undefined : ""}
        ref={parts.ring}
        aria-hidden="true"
        className="ui-motion-fade pointer-events-none absolute z-floating rounded-surface border-2 border-primary-fg shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-primary-fg)_22%,transparent)]"
        style={{ ...FADE_WITH_PANEL, ...layer }}
      />
      <div
        {...slot("coach-mark", { side })}
        {...inertProps(isOut && !isArriving)}
        {...naming}
        {...handlers}
        ref={floating.ref}
        role="dialog"
        tabIndex={-1}
        data-focus-trap-layer=""
        className="z-floating w-max outline-none"
        style={{ ...floating.style, ...layer }}
      >
        <Splash of="popover" side={side} panel={floating.element} isShown={isOpen && !isOut} className="absolute -z-10" />
        <div
          {...slot("popover", { side })}
          {...untilPlaced}
          ref={(node) => {
            parts.panel.current = node;
            presenceRef(node);
          }}
          className={cn(
            "ui-motion-pop flex max-w-[min(22.5rem,calc(100vw-1rem))] flex-col rounded-surface border border-border-subtle bg-bg-surface p-4 text-sm text-fg-default shadow-tooltip",
            ORIGIN_CLASS[side],
            className,
          )}
        >
          {children}
        </div>
        {placed && placed.arrow !== null && (
          <CoachMarkArrow side={side} center={placed.arrow} edge={placed.edge} {...untilPlaced} isLeaving={!isOpen} className="ui-motion-fade pointer-events-none absolute" style={FADE_WITH_PANEL} />
        )}
      </div>
    </FloatingPortal>
  );
}
