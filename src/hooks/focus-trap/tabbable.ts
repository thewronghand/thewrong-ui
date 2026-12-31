const TABBABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button",
  "input",
  "select",
  "textarea",
  "iframe",
  "summary",
  "audio[controls]",
  "video[controls]",
  "[contenteditable]:not([contenteditable='false'])",
  "[tabindex]",
].join(",");

/** Tab으로 갈 수 있는 요소를 Tab 순서로 돌려준다. */
export function getTabbableElements(
  container: HTMLElement,
  floatingLayer = false,
): HTMLElement[] {
  const elements = Array.from(
    container.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR),
  );
  if (floatingLayer && container.matches(TABBABLE_SELECTOR)) {
    elements.unshift(container);
  }
  // Floating UI가 포털 밖으로 나갈 때 저장한 원래 순서를 사용한다.
  const tabIndex = (element: HTMLElement) => {
    const original = floatingLayer ? element.getAttribute("data-tabindex") : null;
    if (original === null) return element.tabIndex;
    return original === "" ? 0 : Number(original);
  };
  // 같은 이름의 라디오 그룹은 체크된 하나만 Tab 정지점이다. 체크된 것이 없으면 모두 남긴다.
  const isRadioStop = (element: HTMLElement) => {
    if (
      !(element instanceof HTMLInputElement) ||
      element.type !== "radio" ||
      !element.name ||
      element.checked
    )
      return true;
    const group = (element.form ?? document).querySelectorAll<HTMLInputElement>(
      `input[type="radio"][name="${CSS.escape(element.name)}"]`,
    );
    return !Array.from(group).some(
      (radio) => radio.checked && radio.form === element.form,
    );
  };
  return elements
    .filter((element) => {
      const style = window.getComputedStyle(element);
      return (
        tabIndex(element) >= 0 &&
        isRadioStop(element) &&
        !element.matches(":disabled") &&
        !element.hasAttribute("data-floating-ui-focus-guard") &&
        !element.closest("[hidden], [inert], [aria-hidden='true']") &&
        style.visibility !== "hidden" &&
        style.visibility !== "collapse" &&
        element.getClientRects().length > 0
      );
    })
    .sort((a, b) => {
      const aOrder = tabIndex(a) > 0 ? tabIndex(a) : Infinity;
      const bOrder = tabIndex(b) > 0 ? tabIndex(b) : Infinity;
      // Infinity - Infinity는 NaN이므로 같은 순서는 명시적으로 0을 돌려 DOM 순서를 유지한다.
      return aOrder === bOrder ? 0 : aOrder - bOrder;
    });
}
