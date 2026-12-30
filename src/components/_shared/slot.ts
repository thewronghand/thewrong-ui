import { watchPointer } from "@/components/_shared/pointer-trace";
import type { SlotAttributes, SlotName } from "@/theme/slots";

type DataAttributes = { "data-ui": string } & Record<`data-${string}`, string | undefined>;

/**
 * 테마가 모양을 바꿀 자리에 이름표를 붙인다. 이름은 src/theme/slots.ts에 먼저 등록한다.
 * 소비자가 넘긴 속성이 이기도록 `{...props}`보다 앞에 펼친다.
 *
 * @example
 * <button {...slot("button", { variant, size, appearance, pending })} {...props}>
 */
export function slot<N extends SlotName>(
  name: N,
  ...[attributes]: keyof SlotAttributes<N> extends never ? [] : [SlotAttributes<N>]
): DataAttributes {
  watchPointer();
  const result: DataAttributes = { "data-ui": name };
  for (const [key, value] of Object.entries(attributes ?? {}) as [string, string | boolean | undefined][])
    result[`data-${key}`] = value === true ? "" : value === false ? undefined : value;
  return result;
}
