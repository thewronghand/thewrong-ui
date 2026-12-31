import { useMemo, useRef } from "react";

import { inOptionOrder, inPickedOrder, valueOf, type ArrangeValues } from "./multi-value";
import type { SelectOption } from "./types";

interface MultiValue {
  /** 고른 값의 옵션. 트리거에 이름을 보일 때 쓴다. */
  selectedOptions: SelectOption[];
  arrange: ArrangeValues;
}

/**
 * 고른 값을 읽고 늘어놓는 방법.
 * 서버 검색이면 찾을 때마다 `options`가 바뀌므로, 한 번 받은 옵션을 기억해 고른 차례대로 둔다. 받은 적이 없는 값은 지키지만 이름을 몰라 보이지 않는다.
 */
export function useMultiValue(options: SelectOption[], value: string[], isExternalSearch: boolean): MultiValue {
  const receivedRef = useRef(new Map<string, SelectOption>());
  return useMemo(() => {
    if (!isExternalSearch) {
      const picked = new Set(value);
      return { selectedOptions: options.filter((option) => picked.has(valueOf(option))), arrange: inOptionOrder(options) };
    }
    const received = receivedRef.current;
    for (const option of options) received.set(valueOf(option), option);
    return { selectedOptions: value.flatMap((item) => received.get(item) ?? []), arrange: inPickedOrder };
  }, [options, value, isExternalSearch]);
}
