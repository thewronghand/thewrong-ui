import { version } from "react";

const TAKES_BOOLEAN = Number.parseInt(version, 10) >= 19;

/**
 * 접힌 내용이 Tab 순서와 접근성 트리에서 빠지게 하는 속성.
 *
 * - `visibility`로 숨기면 안쪽의 `transition-all`이 그 변화를 늦춰, 펼치자마자 부른 `focus()`가 무시된다.
 * - effect나 ref에서 켜고 끄면 안쪽 컴포넌트의 layout effect보다 늦다. 그래서 prop으로 준다.
 * - React 18은 `inert`를 몰라 문자열로 주어야 하고, 19는 빈 문자열을 false로 본다.
 */
export function inertProps(isInert: boolean): { inert?: boolean } {
  if (!isInert) return {};
  return { inert: TAKES_BOOLEAN ? true : ("" as unknown as boolean) };
}
