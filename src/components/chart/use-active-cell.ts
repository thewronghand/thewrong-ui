import { useEffect, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

import { useClickOutside } from "@/hooks/useClickOutside";

import { cellAfterKey, type Cells } from "./cells";

/** 짚은 칸과, 그 칸을 연 방법. 방법에 따라 닫히는 때가 다르다. */
interface ActiveCell {
  index: number;
  by: "pointer" | "touch" | "keyboard";
}

/** 마우스, 손가락, 키보드로 차트의 칸 하나를 짚는다. `handlers`는 `area`에 준다. */
export function useActiveCell(area: RefObject<HTMLDivElement | null>, cells: Cells, isHorizontal: boolean) {
  const [active, setActive] = useState<ActiveCell | null>(null);
  const clear = () => setActive(null);
  useClickOutside(area, clear, active?.by === "touch");
  // 짚어서 연 값은 포커스가 다른 곳에 있어도 ESC로 닫는다.
  const isPointed = active !== null && active.by !== "keyboard";
  useEffect(() => {
    if (!isPointed) return;
    const close = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [isPointed]);

  // 짚은 동안 데이터가 줄어 없어진 칸은 보이지 않는다.
  const shown = active && active.index < cells.count ? active : null;

  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const index = cells.nearest(isHorizontal ? (event.clientY - box.top) / box.height : (event.clientX - box.left) / box.width);
    const by = event.pointerType === "touch" ? "touch" : "pointer";
    setActive((current) => (current?.index === index && current.by === by ? current : { index, by }));
  };
  const press = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      // 대화상자 안에서는 값만 닫고 대화상자는 남긴다.
      if (active) event.stopPropagation();
      return clear();
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const index = cellAfterKey(event.key, shown?.index ?? null, cells.count);
    if (index === null) return;
    event.preventDefault();
    setActive({ index, by: "keyboard" });
  };

  return {
    index: shown?.index ?? null,
    /** 키보드로 옮긴 칸만 스크린리더에 읽어 준다. */
    isByKeyboard: shown?.by === "keyboard",
    handlers: {
      onPointerMove: point,
      onPointerDown: point,
      onPointerLeave: () => setActive((current) => (current?.by === "pointer" ? null : current)),
      onPointerCancel: clear,
      onKeyDown: press,
      onBlur: clear,
    },
  };
}
