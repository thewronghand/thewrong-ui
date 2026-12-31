import type { SelectOption } from "./types";

export const valueOf = (option: SelectOption) => String(option.value);

/** 고른 값을 돌려주기 전에 늘어놓는 방법. */
export type ArrangeValues = (values: string[]) => string[];

/** 옵션이 놓인 차례대로 늘어놓는다. 옵션에 없는 값은 빠진다. */
export const inOptionOrder =
  (options: SelectOption[]): ArrangeValues =>
  (values) => {
    const picked = new Set(values);
    return options.map(valueOf).filter((value) => picked.has(value));
  };

/** 고른 차례 그대로 둔다. 서버 검색의 `options`는 찾은 것뿐이라, 거기에 없는 값도 고른 값이다. */
export const inPickedOrder: ArrangeValues = (values) => values;

/** 옵션 하나를 고르거나 뺀 값. */
export const toggleValue = (value: string[], target: string, arrange: ArrangeValues): string[] =>
  arrange(value.includes(target) ? value.filter((item) => item !== target) : [...value, target]);

/** 전체 선택이 다룰 값. 비활성 옵션은 뺀다. */
export const getSelectableValues = (options: SelectOption[]): string[] =>
  options.filter((option) => !option.disabled).map(valueOf);

export const areAllSelected = (selectable: string[], values: ReadonlySet<string>): boolean =>
  selectable.length > 0 && selectable.every((value) => values.has(value));

/** 보이는 옵션을 모두 고르거나, 이미 모두 골랐으면 모두 뺀 값. 보이지 않는 옵션에서 고른 값은 그대로 둔다. */
export function toggleAll(value: string[], selectable: string[], arrange: ArrangeValues): string[] {
  if (areAllSelected(selectable, new Set(value))) {
    const removed = new Set(selectable);
    return value.filter((item) => !removed.has(item));
  }
  return arrange([...new Set([...value, ...selectable])]);
}
