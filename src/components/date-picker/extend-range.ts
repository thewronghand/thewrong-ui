// 월 피커는 date-fns 없이 쓸 수 있어야 하므로 date-fns를 불러오는 calendar-date와 나눠 둔다.
/** 시작만 골랐으면 끝을 잇고, 다 골랐거나 시작보다 앞을 고르면 새로 시작한다. */
export function extendRange<T>(from: T | null, to: T | null, next: T, isEarlier: (a: T, b: T) => boolean): [T, T | null] {
  return from === null || to !== null || isEarlier(next, from) ? [next, null] : [from, next];
}
