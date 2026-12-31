import {
  autoUpdate,
  flip,
  offset,
  shift,
  size as floatingSize,
  useFloating,
  useMergeRefs,
  type UseFloatingReturn,
} from "@floating-ui/react";
import type { RefCallback } from "react";

import { openerPosition, useUntilPlaced } from "@/components/_shared/side";
import { useLastOpenContent, usePresence } from "@/components/_shared/use-presence";

import { computeSelectPanelMaxWidth } from "./panel-width";

/** 목록 패널의 자리와 크기를 정한다. */
export const useSelectFloating = (isOpen: boolean, onOpenChange: (open: boolean) => void) =>
  useFloating({
    open: isOpen,
    onOpenChange,
    placement: "bottom-start",
    whileElementsMounted: autoUpdate,
    // 테마가 scale로 여닫을 수 있도록 위치에는 transform을 쓰지 않는다.
    transform: false,
    middleware: [
      offset(4),
      flip({ padding: 8 }),
      shift({ padding: 8 }),
      // 트리거 폭을 하한으로, 가용 화면과 최대 폭을 상한으로 사용한다.
      floatingSize({
        apply({ rects, elements, availableHeight, availableWidth }) {
          Object.assign(elements.floating.style, {
            minWidth: `${rects.reference.width}px`,
            maxWidth: `${computeSelectPanelMaxWidth(rects.reference.width, availableWidth)}px`,
            maxHeight: `${Math.min(availableHeight, 320)}px`,
          });
        },
        padding: 8,
      }),
      openerPosition,
    ],
  });

/** 패널이 닫히는 동안 남아 있을 요소와 내용. */
export function useSelectPanel({ context, refs, floatingStyles }: UseFloatingReturn) {
  const { isMounted, ref } = usePresence(context.open);
  const panelRef: RefCallback<HTMLElement> | null = useMergeRefs([refs.setFloating, ref]);
  return {
    context,
    refs,
    floatingStyles,
    isMounted,
    panelRef,
    untilPlaced: useUntilPlaced(context),
    keepContent: useLastOpenContent(context.open),
  };
}

export type SelectPanelState = ReturnType<typeof useSelectPanel>;
