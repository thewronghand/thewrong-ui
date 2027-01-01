import {
  useClick,
  useDismiss,
  useInteractions,
  useListNavigation,
  useRole,
  useTypeahead,
  type FloatingContext,
} from "@floating-ui/react";
import { useLayoutEffect, useMemo, useRef } from "react";

import { useEarlyArrowFocus } from "@/components/_shared/use-early-arrow-focus";

import { getNavDisabledIndices } from "./option-action";
import type { SelectOption } from "./types";
import type { OptionListState } from "./use-option-list";
import type { StartOptionState } from "./use-start-option";

interface SelectNavigationOptions {
  list: OptionListState;
  start: StartOptionState;
  /** 지금 목록에 보이는 옵션. */
  options: SelectOption[];
  value: string;
  searchable: boolean;
  disabled: boolean;
}

/**
 * 빈 목록으로 열면 floating-ui는 다음 장면까지 옵션을 기다렸다가 끝의 옵션을 짚는다. 그 사이에 옵션이 오면 이미 짚은 고른 옵션을 덮으므로 되돌린다.
 * 짚는 것을 막기만 하면 floating-ui가 기억한 자리는 끝의 옵션이라 다음 화살표가 거기서 이어진다. 그래서 짚게 두고 그리기 전에 되돌린다.
 */
function useKeepStart(isWaiting: boolean, selectedIndex: number | null, { activeIndex, setActiveIndex }: OptionListState) {
  const isEarlyRef = useRef(false);
  const coveringIndexRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (isWaiting) isEarlyRef.current = true;
    if (isWaiting || !isEarlyRef.current) return;
    // floating-ui가 먼저 예약한 프레임 콜백 다음에 돈다.
    const frame = requestAnimationFrame(() => {
      isEarlyRef.current = false;
    });
    return () => cancelAnimationFrame(frame);
  }, [isWaiting]);

  useLayoutEffect(() => {
    // 짚은 것이 그려지기 전에 다른 까닭으로 먼저 그려질 수 있다. 그때 되돌리면 짚은 것과 합쳐져 floating-ui가 바뀐 줄 모른다.
    if (coveringIndexRef.current === null || coveringIndexRef.current !== activeIndex) return;
    coveringIndexRef.current = null;
    setActiveIndex(selectedIndex);
  });

  return (index: number | null) => {
    coveringIndexRef.current = isEarlyRef.current && selectedIndex !== null && index !== selectedIndex ? index : null;
    setActiveIndex(index);
  };
}

/** Select를 여닫고 옵션 사이를 옮겨 다니는 포인터와 키보드 조작. */
export function useSelectNavigation(
  context: FloatingContext,
  { list, start, options, value, searchable, disabled }: SelectNavigationOptions,
) {
  const { activeIndex, setActiveIndex, itemsRef } = list;
  // searchable일 땐 useClick의 토글이 input click마다 발화해 옵션 선택 후 다시 open되는 race를 만든다.
  // 여는 일은 SearchTrigger가 누름과 입력을 받아 맡는다.
  const click = useClick(context, { enabled: !disabled && !searchable });
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "listbox" });
  // 비활성 옵션은 건너뛰되, 실행 가능한 액션이 있으면 키보드로 액션에 닿을 수 있게 탐색에 포함한다.
  // 배열로 넘긴다 — 함수형 disabledIndices는 @floating-ui/react 0.27.9부터라 peer 범위(>=0.26)의
  // 이전 버전에서는 화살표 탐색 시 TypeError가 난다.
  const disabledIndices = useMemo(() => getNavDisabledIndices(options), [options]);
  // disabledIndices를 넘기면 floating-ui는 listRef의 빈(null) 칸을 비활성으로 보지 않는다. 목록이 줄면
  // (검색 필터·options 축소) 언마운트된 옵션 칸이 null로 남아 화살표가 DOM에 없는 옵션으로 가므로,
  // 커밋마다 listRef를 현재 옵션 수로 자른다.
  useLayoutEffect(() => {
    itemsRef.current.length = options.length;
  });
  const selectedIndex = start.decide({ options, value, disabledIndices });
  const listNav = useListNavigation(context, {
    listRef: itemsRef,
    activeIndex,
    selectedIndex,
    onNavigate: useKeepStart(start.isWaiting(), selectedIndex, list),
    disabledIndices,
    virtual: searchable, // 검색 input이 포커스 보유, 옵션은 가상 활성화로만
    loop: true,
  });
  const earlyArrow = useEarlyArrowFocus(context, { listRef: itemsRef, activeIndex, enabled: !searchable });
  // searchable이 아닐 때만 typeahead — 검색 input이 따로 있으면 typeahead와 충돌.
  const typeahead = useTypeahead(context, {
    listRef: { current: options.map((option) => option.label) },
    activeIndex,
    onMatch: setActiveIndex,
    enabled: !searchable,
  });
  return useInteractions([click, dismiss, role, earlyArrow, listNav, typeahead]);
}
