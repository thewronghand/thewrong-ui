import type { SelectOption } from "./types";

const valueOf = (option: SelectOption) => String(option.value);

/** 옵션이 놓인 차례대로 늘어놓는다. 옵션에 없는 값은 빠진다. */
const inOptionOrder = (options: SelectOption[], values: ReadonlySet<string>): string[] =>
  options.map(valueOf).filter((value) => values.has(value));

/** 옵션 하나를 고르거나 뺀 값. */
export function toggleValue(options: SelectOption[], values: ReadonlySet<string>, target: string): string[] {
  const next = new Set(values);
  if (!next.delete(target)) next.add(target);
  return inOptionOrder(options, next);
}

/** 전체 선택이 다룰 값. 비활성 옵션은 뺀다. */
export const getSelectableValues = (options: SelectOption[]): string[] =>
  options.filter((option) => !option.disabled).map(valueOf);

export const areAllSelected = (selectable: string[], values: ReadonlySet<string>): boolean =>
  selectable.length > 0 && selectable.every((value) => values.has(value));

/** 보이는 옵션을 모두 고르거나, 이미 모두 골랐으면 모두 뺀 값. 보이지 않는 옵션에서 고른 값은 그대로 둔다. */
export function toggleAll(options: SelectOption[], value: string[], selectable: string[]): string[] {
  if (areAllSelected(selectable, new Set(value))) {
    const removed = new Set(selectable);
    return value.filter((item) => !removed.has(item));
  }
  return inOptionOrder(options, new Set([...value, ...selectable]));
}
