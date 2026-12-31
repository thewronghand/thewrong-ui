import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useDebouncedCallback } from "use-debounce";

import type { SelectOption } from "./types";
import type { OptionListState } from "./use-option-list";
import { filterByLabel } from "./utils";

interface SelectSearchOptions {
  searchable: boolean;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  options: SelectOption[];
  value: string;
  selectedOption: SelectOption | undefined;
  onSearchChange: ((query: string) => void) | undefined;
  searchDebounceMs: number | false;
  validateSearchQuery: ((query: string) => boolean) | undefined;
  list: OptionListState;
  /** 짚은 옵션을 비우고 처음부터 탐색하게 한다. */
  restart: () => void;
}

/** 트리거에 직접 입력하는 검색. 검색어와 거른 옵션을 들고, 여닫을 때 검색어를 고른 값에 맞춘다. */
export function useSelectSearch({
  searchable,
  isOpen,
  setIsOpen,
  options,
  value,
  selectedOption,
  onSearchChange,
  searchDebounceMs,
  validateSearchQuery,
  list,
  restart,
}: SelectSearchOptions) {
  const [query, setQuery] = useState("");
  const [selectAllRequest, setSelectAllRequest] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const selectedLabel = selectedOption?.label ?? "";

  // 외부 검색(서버) 모드: onSearchChange 제공 시 클라이언트 필터를 끄고 입력만 외부에 전달.
  const isExternal = typeof onSearchChange === "function";
  const onSearchChangeRef = useRef(onSearchChange);
  onSearchChangeRef.current = onSearchChange;
  // 0/false면 즉시 호출.
  const debounceMs = Math.max(Number(searchDebounceMs), 0);
  const emitLater = useDebouncedCallback((next: string) => onSearchChangeRef.current?.(next), debounceMs);
  const emitNow = (next: string) => {
    emitLater.cancel();
    onSearchChangeRef.current?.(next);
  };

  // 검색어가 고른 라벨 그대로면 아직 고치지 않은 것이라 전체 옵션을 보인다. 한 글자라도 다르게 입력하면 거르기 시작한다.
  // 값이 있는데 selectedOption이 없는 경우(외부 검색에서 옵션이 바뀐 직후 한 프레임 등)도 고치지 않은 것으로 본다.
  const isUnedited = selectedOption ? query === selectedLabel : value !== "";
  const filter = searchable && !isExternal && !isUnedited ? query : "";
  const filteredOptions = useMemo(() => filterByLabel(options, filter), [options, filter]);

  // 첫 마운트에도 닫힌 것으로 발화한다. 그때 onSearchChange("")를 부르면 부모가 마운트 즉시 fetch를 시작한다.
  const hasOpenedOnceRef = useRef(false);
  const latestRef = useRef({ selectedLabel, emitNow, restart });
  latestRef.current = { selectedLabel, emitNow, restart };

  // - 열릴 때: 검색어를 고른 라벨로 채우고 전체 선택해 "한 글자 입력 = 덮어쓰기" 패턴(MUI Autocomplete)을 보장한다.
  //   전체 선택은 라벨이 input에 들어간 직후(아래 useLayoutEffect)에 한다. 프레임을 기다리면 그 사이 친 글자까지 선택된다.
  // - 닫힐 때: 검색어와 짚은 옵션을 비운다. 외부 검색이면 기다리지 않고 빈 검색어를 알린다. 늦으면 부모의 옵션 리셋이 한 프레임 밀린다.
  // React 18에서는 useEffect 안의 갱신이 다음 키 입력보다 늦게 그려져, 이미 친 글자를 선택한다.
  useLayoutEffect(() => {
    // 값 변경 중에는 검색어를 덮지 않고, 패널이 열릴 때만 현재 라벨을 읽는다.
    const latest = latestRef.current;
    if (!isOpen) {
      setQuery("");
      latest.restart();
      if (hasOpenedOnceRef.current && isExternal) latest.emitNow("");
      return;
    }
    hasOpenedOnceRef.current = true;
    if (!searchable) return;
    setQuery(latest.selectedLabel);
    if (latest.selectedLabel !== "") setSelectAllRequest((count) => count + 1);
  }, [isOpen, searchable, isExternal]);

  useLayoutEffect(() => {
    if (selectAllRequest > 0) inputRef.current?.select();
  }, [selectAllRequest]);

  return {
    query,
    inputRef,
    filteredOptions,
    /** 입력칸에 보일 글자. 닫혀 있으면 고른 라벨이다. */
    text: isOpen ? query : selectedLabel,
    clear: () => setQuery(""),
    change: (next: string) => {
      if (validateSearchQuery && !validateSearchQuery(next)) return;
      if (next !== query) {
        list.scrollToTop();
        restart();
      }
      setQuery(next);
      if (isExternal && debounceMs > 0) emitLater(next);
      else if (isExternal) emitNow(next);
      // 입력하면 자동으로 패널 펼침.
      if (!isOpen) setIsOpen(true);
    },
  };
}
