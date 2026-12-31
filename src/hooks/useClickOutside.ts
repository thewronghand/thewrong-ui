import { useEffect, type RefObject } from "react";

/**
 * 외부 클릭 감지 훅
 *
 * 특정 요소 외부를 클릭했을 때 핸들러를 실행해요.
 * 모달, 드롭다운, 사이드바 등에서 사용할 수 있어요.
 * 마우스, 터치, 펜 모두 누르는 순간(`pointerdown`)에 한 번 실행하고, 비활성 버튼을 눌러도 실행해요.
 *
 * @example
 * ```tsx
 * const ref = useRef<HTMLDivElement>(null);
 * useClickOutside(ref, () => {
 *   console.log("외부 클릭됨");
 * });
 * ```
 */
export function useClickOutside<T extends HTMLElement = HTMLElement>(
  ref: RefObject<T | null>,
  handler: (event: PointerEvent) => void,
  enabled = true,
) {
  useEffect(() => {
    if (!enabled) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;

      // ref가 없거나, 클릭한 요소가 ref 내부에 있으면 무시
      if (!ref.current || ref.current.contains(target)) {
        return;
      }

      handler(event);
    };

    // 비활성 버튼 위의 mousedown은 문서까지 오지 않는 브라우저가 있다.
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [ref, handler, enabled]);
}
