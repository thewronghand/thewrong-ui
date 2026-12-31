import { useId, useRef, useState } from "react";

import type { SelectOption } from "./types";

/** 열린 목록에서 지금 짚은 옵션과, 목록·옵션 요소의 자리. 고른 값과는 다르다. */
export function useOptionList() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const itemsRef = useRef<Array<HTMLElement | null>>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  // a11y: aria-controls / aria-activedescendant 연결용 안정 ID.
  const listboxId = useId();
  const optionId = (index: number) => `${listboxId}-opt-${index}`;

  return {
    activeIndex,
    setActiveIndex,
    itemsRef,
    scrollRef,
    listboxId,
    optionId,
    /** 넘긴 옵션 가운데 짚은 것. */
    getActiveOption: (options: SelectOption[]) => (activeIndex === null ? undefined : options[activeIndex]),
    /** 짚은 옵션의 요소. 짚은 것이 없으면 null이다. */
    getActiveItem: () => (activeIndex === null ? null : itemsRef.current[activeIndex]),
    scrollToTop: () => {
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
    },
  };
}

export type OptionListState = ReturnType<typeof useOptionList>;

/** 트리거(combobox)가 목록을 가리키는 속성. */
export const getComboboxProps = ({ activeIndex, listboxId, optionId }: OptionListState, isOpen: boolean) => ({
  "aria-haspopup": "listbox" as const,
  "aria-expanded": isOpen,
  "aria-controls": isOpen ? listboxId : undefined,
  "aria-activedescendant": activeIndex === null ? undefined : optionId(activeIndex),
});
