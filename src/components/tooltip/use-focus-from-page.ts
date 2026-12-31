import { useEffect, useRef, type FocusEvent } from "react";

/** 포커스가 지금 그 요소에 있는지. shadow root나 iframe 안의 포커스는 바깥 문서에서 보이지 않으므로 요소가 속한 곳에서 읽는다. */
const isFocused = (element: Element) => (element.getRootNode() as Partial<Document | ShadowRoot>).activeElement === element;

/**
 * 감싼 요소에 온 포커스가 페이지에서 온 것인지 알려 주는 함수를 준다.
 *
 * 감싼 메뉴나 팝오버의 패널은 Portal로 그려도 포커스 이벤트가 React 트리를 따라 온다. 패널 안에서 옮긴 것과 패널이 닫히며 돌려준 것은 페이지에서 온 것이 아니다.
 * 돌려준 것은 언제나 포커스가 패널에 있을 때 누른 키나 포인터에서 이어진다. 그래서 누르는 순간 포커스가 패널에 없었으면 다음 포커스는 사용자가 옮긴 것으로 본다. Tab도 사용자가 옮긴 것이다.
 */
export function useFocusFromPage() {
  const popupFocusRef = useRef<Element | null>(null);
  const watchRef = useRef<AbortController | null>(null);

  useEffect(() => () => watchRef.current?.abort(), []);

  const forget = () => {
    popupFocusRef.current = null;
    watchRef.current?.abort();
    watchRef.current = null;
  };

  return (event: FocusEvent): boolean => {
    // 패널의 앞뒤에 있는 포커스 가드는 받은 포커스를 바로 넘긴다. 그 이벤트는 넘겨받은 곳의 것보다 늦게 온다.
    if (!isFocused(event.target)) return false;
    if (event.currentTarget.contains(event.target)) {
      const isReturned = popupFocusRef.current !== null;
      forget();
      return !isReturned;
    }
    popupFocusRef.current = event.target;
    if (watchRef.current) return false;
    const controller = new AbortController();
    const check = (input: Event) => {
      if (!popupFocusRef.current || !isFocused(popupFocusRef.current) || (input as KeyboardEvent).key === "Tab") forget();
    };
    // 감싼 요소가 iframe 안에 있어도 패널은 바깥 문서에 그려진다.
    for (const owner of new Set([event.target.ownerDocument, event.currentTarget.ownerDocument]))
      for (const type of ["keydown", "pointerdown"]) owner.addEventListener(type, check, { capture: true, signal: controller.signal });
    watchRef.current = controller;
    return false;
  };
}
