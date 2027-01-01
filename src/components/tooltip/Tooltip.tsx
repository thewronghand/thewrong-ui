import {
  autoUpdate,
  flip,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useMergeRefs,
} from "@floating-ui/react";
import { type FocusEvent, type MouseEvent, type PointerEvent, type ReactNode, type TouchEvent, useEffect, useId, useLayoutEffect, useState } from "react";

import { FloatingPortal } from "@/components/_shared/floating-portal";
import { openerPosition, sideOf, useUntilPlaced } from "@/components/_shared/side";
import { slot } from "@/components/_shared/slot";
import { useLastOpenContent, usePresence } from "@/components/_shared/use-presence";
import { cn } from "@/lib/utils";

import { useFocusFromPage } from "./use-focus-from-page";

const SHOWN = ":not([hidden], [hidden] *)";
const FOCUSABLE = ":is(a[href], button, input, select, textarea, summary, [tabindex], [contenteditable]:not([contenteditable='false'])):not([tabindex='-1'], [type='hidden'], :disabled)" + SHOWN;
const OFF = ":is(:is(button, input, select, textarea):disabled, a[aria-disabled='true'])" + SHOWN;

/** 눈에 보이는 글자만 모은다. 안에 숨긴 설명이나 아이콘 도움말은 이름이 아니다. */
function visibleText(element: Element): string {
  const copy = element.cloneNode(true) as Element;
  copy.querySelectorAll("[hidden], [aria-hidden='true'], [role='button'], select, textarea").forEach((node) => node.remove());
  copy.querySelectorAll("img, svg[aria-label]").forEach((node) => node.replaceWith(node.getAttribute("aria-label") ?? node.getAttribute("alt") ?? ""));
  return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
}

function nameOf(element: Element): string {
  const labels = (element.getAttribute("aria-labelledby") ?? "").split(/\s+/).filter(Boolean)
    .map((id) => document.getElementById(id)).filter((label) => label !== null);
  if (labels.length > 0) return labels.map(visibleText).join(" ");
  const own = element.getAttribute("aria-label");
  if (own) return own;
  const label = (element as Partial<HTMLInputElement>).labels?.[0];
  if (label) return visibleText(label);
  const text = element.matches("fieldset") ? element.querySelector(":scope > legend") : element.matches("button, a") ? element : null;
  const spare = element.matches("input:is([type='submit'], [type='button'])") ? "value" : "title";
  return (text && visibleText(text)) || element.getAttribute(spare) || element.getAttribute("placeholder") || "";
}

/** 감싼 것이 모두 꺼져 포커스할 곳이 없으면 그 이름을, 아니면 null을 준다. 하나로 부를 이름이 없으면 비운다. */
function findOffName(wrapper: Element): string | null {
  const controls = [...wrapper.querySelectorAll(OFF)];
  if (controls.length === 0 || wrapper.querySelector(FOCUSABLE)) return null;
  // 라디오 묶음이나 구간 슬라이더는 모두를 감싼 요소가, 숫자나 날짜 입력처럼 버튼이 딸린 것은 입력칸이 이름을 가진다.
  const group = [...wrapper.querySelectorAll("[aria-label], [aria-labelledby], fieldset")].find((item) => controls.every((control) => item.contains(control)));
  const inputs = controls.filter((control) => !control.matches("button"));
  const [main, another] = group ? [group] : inputs.length > 0 ? inputs : controls;
  return another ? "" : nameOf(main);
}

export interface TooltipProps {
  children: ReactNode;
  /**
   * 툴팁 내용. `string`이면 한 줄(`whitespace-nowrap`)로 그린다. 불릿 목록처럼 조립한 `ReactNode`를 넘기면
   * 최대 폭(20rem, `max-w-xs`) 안에서 여러 줄로 그린다 — 줄바꿈 여부는 별도 prop 없이 내용의 타입으로 정한다.
   * 문자열 안의 `\n`은 줄바꿈하지 않는다(여러 줄이 필요하면 ReactNode로 넘긴다).
   *
   * 빈 내용: `null`·`undefined`·`false`(`true` 포함, React가 그리지 않는 값)·`""`·공백뿐인 문자열이면 툴팁을 열지 않고
   * 트리거에 툴팁 연결(aria)도 붙이지 않는다. `0` 같은 숫자는 React가 그리는 값이라 내용으로 보고 연다.
   * 툴팁은 포인터를 받지 않으므로 버튼·링크 같은 상호작용 요소는 넣지 않는다(필요하면 `Popover`).
   *
   * 설명은 열린 동안 `aria-describedby`로 이어진다. 붙는 곳은 children 안에서 포커스된 요소이고, 포커스가 없으면 첫 번째
   * 포커스할 수 있는 요소다. 그런 요소가 없으면 children을 감싼 span이다. 이미 있던 설명은 남긴다.
   * 열려야 읽히므로 꼭 알아야 하는 정보는 툴팁에만 두지 않는다.
   *
   * 감싼 것이 꺼져 있으면(`disabled`) 닫혀 있어도 읽히도록 숨긴 사본을 함께 그리므로 `id`를 넣지 않는다.
   */
  content: ReactNode;
  /** 뜨는 방향. 공간이 부족하면 반대편으로 바뀐다. */
  position?: "top" | "bottom" | "left" | "right";
  /** hover/focus 후 노출까지 딜레이(ms). 기본 100. */
  delayMs?: number;
  /** children을 감싼 요소에 병합되는 클래스. 폭을 채우는 입력칸을 감쌀 때는 `w-full`을 준다. */
  className?: string;
}

/**
 * 툴팁 — `@floating-ui/react` 기반.
 *
 * - **자동 flip**: 위 공간 부족하면 아래로 자동 전환
 * - **viewport boundary clamp**: 화면 끝에 닿으면 자동 shift
 * - **스크롤/resize 자동 추적**: trigger가 움직여도 따라감
 * - **Portal 렌더**: 부모 overflow:hidden에 잘리지 않음
 * - **focus/keyboard 접근성** 내장
 * - **꺼진 컨트롤의 이유**: 감싼 버튼이나 입력칸이 `disabled`라 포커스할 곳이 없으면 감싼 요소가 대신 포커스를 받는다.
 *   마우스를 올리거나, Tab으로 옮겨 가거나, 터치로 누르면 이유가 열린다
 *
 * hover/focus로 뜨는 짧은 힌트에 쓴다. 문자열은 한 줄, 불릿 목록 같은 ReactNode는 최대 폭 20rem 안에서
 * 여러 줄로 그린다. 툴팁은 포인터를 받지 않는 설명 전용이므로 안에서 클릭·선택이 필요한
 * 콘텐츠는 `Popover`를 쓸 것. 물음표 아이콘 도움말은 `InfoTooltip`.
 *
 * @example
 * ```tsx
 * <Tooltip content="최근 30일 기준">
 *   <InfoIcon />
 * </Tooltip>
 * <Tooltip content={reason}>
 *   <Button disabled={reason !== null}>내보내기</Button>
 * </Tooltip>
 * ```
 */
export function Tooltip({
  children,
  content,
  position = "top",
  delayMs = 100,
  className,
}: TooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  // React가 그리지 않는 값(null·undefined·boolean)과 공백뿐인 문자열만 내용 없음으로 본다.
  // 0 같은 숫자는 React가 그리는 값이라 내용이다(Boolean(0)으로 판정하면 빈 내용이 된다).
  const hasContent =
    content != null &&
    typeof content !== "boolean" &&
    (typeof content !== "string" || content.trim().length > 0);

  const { refs, floatingStyles, context } = useFloating({
    // 빈 내용은 열림 상태에 참여하지 않는다. open을 파생값으로 두면 열린 채 내용이 비워지는 렌더에서도 깜빡이지 않는다.
    open: hasContent && isOpen,
    onOpenChange: (nextOpen) => setIsOpen(hasContent && nextOpen),
    placement: position,
    // hover/scroll 시 위치 자동 갱신.
    whileElementsMounted: autoUpdate,
    // 테마가 scale로 여닫을 수 있도록 위치에는 transform을 쓰지 않는다.
    transform: false,
    middleware: [
      offset(6),
      // 공간 부족 시 반대편으로 flip. 위/아래 툴팁은 옆으로 돌리면 이웃 요소를 덮으므로 좌/우만 축을 바꾼다.
      flip({
        fallbackAxisSideDirection:
          position === "left" || position === "right" ? "start" : "none",
      }),
      // viewport 경계로 shift, 8px 여백.
      shift({ padding: 8 }),
      openerPosition,
    ],
  });

  // 감싼 것이 꺼져 있을 때의 이름. 켜져 있으면 null이다.
  const [offName, setOffName] = useState<string | null>(null);
  const isOff = offName !== null;
  const descriptionId = useId();

  // 터치에서 흉내 낸 mouseenter가 먼저 열면 누른 것이 닫는 동작이 된다.
  const hover = useHover(context, { delay: { open: delayMs, close: 0 }, mouseOnly: isOff });
  const focus = useFocus(context);
  const click = useClick(context, { enabled: isOff, ignoreMouse: true });
  const dismiss = useDismiss(context);
  const tooltipId = useId();
  const [focused, setFocused] = useState<Element | null>(null);
  const isShown = hasContent && isOpen;

  useLayoutEffect(() => {
    if (!hasContent) setIsOpen(false);
  }, [hasContent]);

  // 감싼 팝오버가 ESC를 가져가면 useDismiss에는 오지 않는다. 툴팁도 함께 닫아 다음 ESC를 가져가지 않게 한다.
  const { onOpenChange } = context;
  useEffect(() => {
    const owner = refs.domReference.current?.ownerDocument;
    if (!isShown || !owner) return;
    const close = (event: KeyboardEvent) => {
      // onOpenChange로 닫아야 곧 열려던 hover의 타이머도 멈춘다.
      // 툴팁만 떠 있으면 useDismiss가 닫으면서 ESC를 멈춰야 하므로, 이 ESC가 다 돌고 난 뒤에 닫는다.
      // 그때는 포커스가 이미 떠났을 수 있다. 까닭을 "escape-key"로 주면 useFocus가 다음에 온 포커스를 버린다.
      if (event.key === "Escape" && !event.isComposing) setTimeout(() => onOpenChange(false, event));
    };
    owner.addEventListener("keydown", close, { capture: true });
    return () => owner.removeEventListener("keydown", close, { capture: true });
  }, [isShown, refs, onOpenChange]);

  // 꺼졌는지는 children이 정하므로 DOM에서 읽는다. <fieldset disabled>처럼 바깥에서 꺼지는 것은 다시 그릴 때 읽는다.
  useLayoutEffect(() => {
    const wrapper = refs.domReference.current;
    if (!wrapper) return;
    const read = () => {
      const name = hasContent ? findOffName(wrapper) : null;
      // 이유를 읽는 사이에 켜지면 감싼 요소가 포커스를 잃기 전에 켜진 컨트롤로 넘긴다.
      if (name === null && document.activeElement === wrapper) wrapper.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });
      setOffName(name);
    };
    read();
    if (!hasContent) return;
    const observer = new MutationObserver(read);
    observer.observe(wrapper, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["disabled", "aria-disabled", "aria-label", "aria-labelledby", "tabindex", "href"] });
    return () => observer.disconnect();
  });

  // 스크린리더는 포커스된 요소의 설명만 읽는다. children이 props를 넘겨받지 않는 컴포넌트여도 이어지도록 DOM에서 잇는다.
  useLayoutEffect(() => {
    const wrapper = refs.domReference.current;
    if (!isShown || isOff || !wrapper) return;
    let target: Element | null = null;
    const idsOf = (element: Element) => (element.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
    const disconnect = () => {
      const rest = target ? idsOf(target).filter((id) => id !== tooltipId) : [];
      if (rest.length > 0) target?.setAttribute("aria-describedby", rest.join(" "));
      else target?.removeAttribute("aria-describedby");
    };
    const connect = () => {
      const next = focused && wrapper.contains(focused) ? focused : (wrapper.querySelector(FOCUSABLE) ?? wrapper);
      if (next !== target) disconnect();
      target = next;
      const ids = idsOf(next);
      if (!ids.includes(tooltipId)) next.setAttribute("aria-describedby", [...ids, tooltipId].join(" "));
    };
    connect();
    // 열려 있는 동안 children이 설명을 바꾸거나 요소를 갈아 끼우면 다시 잇는다.
    const observer = new MutationObserver(connect);
    observer.observe(wrapper, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-describedby", "disabled", "tabindex"] });
    return () => {
      observer.disconnect();
      disconnect();
    };
  }, [isShown, isOff, focused, tooltipId, refs]);

  const isFromPage = useFocusFromPage();
  const focusFromPage = {
    reference: {
      ...focus.reference,
      onFocus: (event: FocusEvent) => {
        if (isFromPage(event)) focus.reference?.onFocus?.(event);
      },
    },
  };

  const { getReferenceProps, getFloatingProps } = useInteractions([
    hover,
    focusFromPage,
    click,
    dismiss,
  ]);

  const presence = usePresence(isShown);
  const setFloating = useMergeRefs([refs.setFloating, presence.ref]);
  const untilPlaced = useUntilPlaced(context);
  // 내용이 비어서 닫힐 때도 닫히는 동안에는 있던 내용을 보인다.
  const shownContent = useLastOpenContent(isShown)(() => content);

  return (
    <>
      <span
        ref={refs.setReference}
        {...(hasContent
          ? getReferenceProps({
              onFocus: (event: FocusEvent) => setFocused(event.target),
              onBlur: () => setFocused(null),
              // 꺼진 버튼을 누른 것이므로 이유만 열고, 누를 수 있는 행이나 카드에는 알리지 않는다.
              onClick: isOff ? (event: MouseEvent) => event.stopPropagation() : undefined,
              // 스크롤하도록 남긴 꺼진 textarea에서는 click이 오지 않는다. 스크롤하면 pointercancel이 온다.
              onPointerUp: isOff
                ? (event: PointerEvent) => {
                    if (event.pointerType === "touch" && (event.target as Element).matches("textarea")) setIsOpen((open) => !open);
                  }
                : undefined,
              // 뒤따르는 흉내 마우스 이벤트가 방금 여닫은 것을 hover로 되돌리지 않게 막는다.
              onTouchEnd: isOff
                ? (event: TouchEvent) => {
                    if (event.cancelable && (event.target as Element).matches("textarea")) event.preventDefault();
                  }
                : undefined,
            })
          : {})}
        {...(isOff
          ? { role: "group", tabIndex: 0, "data-off-reason": "", "aria-disabled": true, "aria-label": offName || undefined, "aria-describedby": descriptionId }
          : {})}
        className={cn(
          "inline-flex",
          // 꺼진 컨트롤은 포인터 이벤트를 삼키므로 감싼 요소가 직접 받는다. 안을 스크롤할 수 있는 textarea와 fieldset은 뺀다.
          isOff && "cursor-not-allowed rounded-control-medium [&_:is(button,input,select):disabled]:pointer-events-none focus-visible:outline-hidden focus-visible:ring-button focus-visible:ring-focus-primary",
          className,
        )}
      >
        {children}
        {isOff && <span id={descriptionId} hidden>{content}</span>}
      </span>
      {presence.isMounted && (
        <FloatingPortal>
          <div
            {...slot("tooltip", { side: sideOf(context.placement) })}
            {...untilPlaced}
            ref={setFloating}
            style={floatingStyles}
            {...(isShown ? { ...getFloatingProps(), id: tooltipId, role: "tooltip" } : { "aria-hidden": true })}
            className={cn(
              "z-floating pointer-events-none w-max rounded-tooltip bg-bg-tooltip px-2 py-1 text-xs text-fg-tooltip",
              // 문자열 툴팁은 기존 한 줄 모양을 유지하고, ReactNode(불릿 목록 등)만 줄바꿈을 허용한다.
              typeof shownContent === "string" ? "whitespace-nowrap" : "max-w-xs",
            )}
          >
            {shownContent}
          </div>
        </FloatingPortal>
      )}
    </>
  );
}
