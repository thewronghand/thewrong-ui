import { useEffect, useRef, type FocusEvent } from "react";

/** 포커스가 지금 그 요소에 있는지. shadow root나 iframe 안의 포커스는 바깥 문서에서 보이지 않으므로 요소가 속한 곳에서 읽는다. */
const isFocused = (element: Element) => (element.getRootNode() as Partial<Document | ShadowRoot>).activeElement === element;

/** 포커스를 옮기는 키. 누르고 있는 동안 온 포커스는 사용자가 옮긴 것이다. */
const MOVES = /^(Tab|Arrow|Home$|End$)/;

/**
 * 감싼 요소에 온 포커스가 페이지에서 온 것인지 알려 주는 함수를 준다.
 *
 * 감싼 메뉴나 팝오버의 패널은 Portal로 그려도 포커스 이벤트가 React 트리를 따라 온다. 패널 안에서 옮긴 것과 패널이 닫히며 돌려준 것은 페이지에서 온 것이 아니다.
 * 패널에 포커스가 간 뒤 처음 감싼 요소로 온 포커스는, 사용자가 키로 옮긴 것이 아니면 돌려준 것으로 본다. 패널이 닫힐 때 포커스가 패널에 있었는지는 보지 않는다. 누른 버튼이 꺼지거나 사라지면 포커스는 이미 body에 있다.
 */
export function useFocusFromPage() {
  const watchRef = useRef<AbortController | null>(null);
  const isMovingRef = useRef(false);

  useEffect(() => () => watchRef.current?.abort(), []);

  return (event: FocusEvent): boolean => {
    // 패널의 앞뒤에 있는 포커스 가드는 받은 포커스를 바로 넘긴다. 그 이벤트는 넘겨받은 곳의 것보다 늦게 온다.
    if (!isFocused(event.target)) return false;
    if (event.currentTarget.contains(event.target)) {
      const isReturned = watchRef.current !== null && !isMovingRef.current;
      watchRef.current?.abort();
      watchRef.current = null;
      return !isReturned;
    }
    if (watchRef.current) return false;
    const controller = new AbortController();
    watchRef.current = controller;
    isMovingRef.current = false;
    const note = ({ type, key }: KeyboardEvent) => {
      isMovingRef.current = type === "keydown" && MOVES.test(key);
    };
    // 감싼 요소가 iframe 안에 있어도 패널은 바깥 문서에 그려진다.
    for (const owner of new Set([event.target.ownerDocument, event.currentTarget.ownerDocument]))
      for (const type of ["keydown", "keyup"] as const) owner.addEventListener(type, note, { capture: true, signal: controller.signal });
    return false;
  };
}
