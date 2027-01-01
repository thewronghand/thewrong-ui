import { useRef } from "react";

import type { SelectOption } from "./types";
import type { OptionListState } from "./use-option-list";

/** 열 때 시작할 옵션의 번호. `first`는 고를 수 있는 첫 옵션이고, `undecided`는 아직 정하지 않은 것이다. */
type StartOption = number | "first" | "undecided";

interface DecideOptions {
  options: SelectOption[];
  value: string;
  disabledIndices: number[];
}

/**
 * 열 때 시작할 옵션을 정한다. 고른 값에서 시작한다.
 *
 * 정하지 않으면 키보드로 열 때 첫 옵션이 활성이 되어, 열고 바로 Enter만 눌러도 값이 첫 옵션으로 바뀐다.
 * - 한 번 열 때 한 번만 정한다. floating-ui는 selectedIndex가 바뀔 때마다 그 옵션을 활성으로 만들고 스크롤하므로,
 *   렌더마다 다시 계산하면 옵션이 추가될 때 사용자가 옮긴 위치를 잃고 onLoadMore가 잇달아 불린다.
 * - 빈 목록으로 열면 옵션이 처음 도착했을 때 정한다.
 * - 닫힌 채 글자로 찾은 옵션(typeahead)이 있으면 그 옵션이 먼저다.
 * - 고른 옵션이 없거나 비활성이면 고를 수 있는 첫 옵션에서 시작한다.
 */
export function useStartOption(isOpen: boolean, { activeIndex, setActiveIndex }: OptionListState) {
  const startRef = useRef<StartOption>("undecided");
  if (!isOpen) startRef.current = activeIndex ?? "undecided";

  return {
    /** 렌더할 때 불러 `useListNavigation`의 `selectedIndex`로 넘긴다. */
    decide: ({ options, value, disabledIndices }: DecideOptions): number | null => {
      // 닫힌 채 글자로 찾은 옵션까지 넘기면, 패널이 닫히는 동안 바뀐 것으로 보고 찾은 옵션을 비운다.
      if (!isOpen) return null;
      if (startRef.current === "undecided" && options.length > 0) {
        const index = options.findIndex((option) => String(option.value) === value);
        startRef.current = index === -1 || disabledIndices.includes(index) ? "first" : index;
      }
      return typeof startRef.current === "number" ? startRef.current : null;
    },
    /** 빈 목록으로 열려 아직 정하지 못했는지. `decide` 뒤에 부른다. */
    isWaiting: () => isOpen && startRef.current === "undecided",
    /**
     * 짚은 옵션을 비우고 처음부터 탐색하게 한다. 검색어를 고치거나 값을 지울 때 부른다.
     * 짚은 옵션만 비우면 고른 옵션이 다시 활성이 되어 지운 값이 Enter로 다시 선택된다.
     */
    restart: () => {
      // 닫힌 채 지웠으면 다음에 열 때 다시 정한다.
      startRef.current = isOpen ? "first" : "undecided";
      setActiveIndex(null);
    },
  };
}

export type StartOptionState = ReturnType<typeof useStartOption>;
