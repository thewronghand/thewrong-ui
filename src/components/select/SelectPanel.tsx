import { FloatingFocusManager, type useInteractions } from "@floating-ui/react";
import type { ReactNode, RefObject } from "react";

import { FloatingPortal } from "@/components/_shared/floating-portal";
import { sideOf } from "@/components/_shared/side";
import { slot } from "@/components/_shared/slot";
import { Splash } from "@/components/_shared/splash";
import { cn } from "@/lib/utils";

import type { SelectPanelState } from "./use-select-panel";

interface SelectPanelProps {
  panel: SelectPanelState;
  listboxId: string;
  getFloatingProps: ReturnType<typeof useInteractions>["getFloatingProps"];
  /** 검색칸이 있으면 포커스를 옵션으로 옮기지 않는다. */
  searchable: boolean;
  /** 닫힌 뒤 포커스가 돌아갈 곳. 없으면 트리거다. */
  returnFocus?: RefObject<HTMLElement | null>;
  className: string;
  /** 열려 있을 때만 부른다. 닫히는 동안에는 마지막으로 그린 것이 남는다. */
  children: () => ReactNode;
}

/** 트리거에 붙어 뜨는 상자. */
export function SelectPanel({
  panel: { context, refs, floatingStyles, isMounted, panelRef, untilPlaced, keepContent },
  listboxId,
  getFloatingProps,
  searchable,
  returnFocus,
  className,
  children,
}: SelectPanelProps) {
  if (!isMounted) return null;
  const isOpen = context.open;
  const side = sideOf(context.placement);
  return (
    <FloatingPortal>
      <Splash of="select-panel" side={side} panel={refs.floating} isShown={isOpen} className="z-floating" style={floatingStyles} />
      <FloatingFocusManager
        context={context}
        // 닫히는 애니메이션을 기다리지 않고 포커스를 바로 돌려준다.
        disabled={!isOpen}
        modal={false}
        // 검색칸이 있으면 -1로 두어 입력칸이 포커스를 갖게 한다.
        // 없으면 0으로 패널 안에 포커스를 넣는다. 시작 옵션으로 옮기는 것은 useListNavigation이다.
        initialFocus={searchable ? -1 : 0}
        returnFocus={returnFocus}
      >
        <div
          {...slot("select-panel", { side })}
          {...untilPlaced}
          ref={panelRef}
          style={floatingStyles}
          // 닫히는 패널은 여는 칸과 이어진 목록이 아니다.
          {...(isOpen ? { id: listboxId, ...getFloatingProps() } : { "aria-hidden": true })}
          className={cn(
            "z-floating w-max overflow-hidden rounded-surface border border-border-subtle bg-bg-surface shadow-overlay",
            className,
          )}
        >
          {keepContent(children)}
        </div>
      </FloatingFocusManager>
    </FloatingPortal>
  );
}
