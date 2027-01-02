import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { useUntilPlaced } from "@/components/_shared/side";
import { useLastOpenContent, usePresence } from "@/components/_shared/use-presence";
import { VisuallyHidden } from "@/components/visually-hidden";
import { useMessages } from "@/locale/context";

import { CoachMarkContent } from "./CoachMarkContent";
import { CoachMarkLayer } from "./CoachMarkLayer";
import { useAnnouncement } from "./use-announcement";
import { useBubbleFocus, useFocusWithin } from "./use-bubble-focus";
import { getTargetId, useCoachPosition, type CoachPlacement } from "./use-coach-position";
import { isInFloatingPanel, useScrollIntoView, useTarget, useUnreachable, type CoachTarget } from "./use-target";

export interface CoachMarkProps {
  /** 열림 상태. 앱이 정한다. */
  open: boolean;
  /**
   * X를 누르거나 말풍선 안에 포커스가 있을 때 ESC를 누르면 `false`로 부른다. 바깥을 눌러도, 대상이 가려지거나 사라져도 부르지 않는다.
   * 주지 않으면 X를 그리지 않고 ESC도 가져가지 않는다.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * 강조할 요소. 요소를 그대로 주거나 ref를 준다. `null`이면 말풍선을 그리지 않는다.
   *
   * 모달의 내용처럼 늦게 생기는 요소는 콜백 ref로 받아 `useState`에 담아 넘긴다. ref 객체는 채워져도 화면을 다시 그리지 않아,
   * 다른 까닭으로 다시 그려질 때까지 말풍선이 뜨지 않는다.
   *
   * @example
   * const [field, setField] = useState<HTMLElement | null>(null);
   * <div ref={setField}>...</div>
   * <CoachMark open target={field}>...</CoachMark>
   */
  target: CoachTarget;
  /** 뜨는 쪽. 자리가 없으면 반대쪽, 옆쪽 순으로 옮긴다. @default "bottom" */
  placement?: "top" | "bottom" | "left" | "right";
  /** 지금 단계. 1부터 센다. `stepCount`와 함께 줄 때만 "3/7"처럼 보인다. */
  step?: number;
  /** 전체 단계의 수. */
  stepCount?: number;
  /** 제목. 스크린 리더가 말풍선의 이름으로 읽는다. */
  title?: ReactNode;
  /** 안내하는 글. `Progress`처럼 글이 아닌 것도 넣을 수 있다. 이것만 바뀌면 스크린 리더가 다시 읽지 않는다. */
  children?: ReactNode;
  /** 아래 오른쪽에 놓는 버튼들. */
  actions?: ReactNode;
  /** 말풍선 상자에 병합되는 클래스. 폭이나 배경을 덮을 때 쓴다. */
  className?: string;
}

/** 글이 있는 단계. 둘 가운데 하나라도 없으면 그리지 않는다. */
function useStep(step: number | undefined, stepCount: number | undefined) {
  const messages = useMessages();
  if (step === undefined || stepCount === undefined) return null;
  return { shown: `${step}/${stepCount}`, spoken: messages.stepOf(step, stepCount) };
}

/** 제목이 없으면 정해 둔 문구로 부른다. */
function useNaming(hasTitle: boolean, titleId: string) {
  const messages = useMessages();
  return hasTitle ? { "aria-labelledby": titleId } : { "aria-label": messages.guide };
}

/** 새 대상이 스크롤해 오거나 앞의 모달이 닫히기를 기다리는 시간. 넘으면 가려진 것으로 본다. */
const ARRIVAL_MS = 1500;

/** 새 대상이 아직 한 번도 보이지 않았는지. */
function useArriving(target: HTMLElement | null, isSeen: boolean): boolean {
  const [arrived, setArrived] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (!target || isSeen) {
      setArrived(target);
      return;
    }
    const timer = setTimeout(() => setArrived(target), ARRIVAL_MS);
    return () => clearTimeout(timer);
  }, [target, isSeen]);
  return target !== null && !isSeen && arrived !== target;
}

/**
 * 보이지 않는 대상은 열릴 때 한 번 보이는 곳으로 스크롤하고, 그래도 보이지 않는 동안에는 숨긴다.
 * 포커스가 안에 있는 채로 단계를 넘겨 새 대상이 오는 동안(`isArriving`)에는 그리지만 않는다. 포커스를 내보내면 이어서 누른 Enter가 다른 것을 누른다.
 */
function useConcealment(element: HTMLElement | null, { isOpen, placed, hasFocus }: { isOpen: boolean; placed: CoachPlacement | undefined; hasFocus: boolean }) {
  const target = isOpen ? element : null;
  const isUnreachable = useUnreachable(target);
  useScrollIntoView(target, !isUnreachable);
  const isOut = isUnreachable || Boolean(placed?.isTargetHidden);
  const isArriving = useArriving(target, !isOut && target !== null && placed?.targetId === getTargetId(target));
  return { isOut, isArriving: isOut && isArriving && hasFocus };
}

/**
 * 화면에 이미 있는 요소를 테두리로 강조하고 그 옆에 안내를 띄운다. 처음 쓰는 사람에게 순서대로 알려 줄 때 쓴다.
 *
 * - **단계의 순서는 앱이 정한다.** `target`과 내용을 바꾸면 말풍선이 옮겨 간다. 하나만 그려 두고 `step`을 바꾼다.
 * - **화면을 막지 않는다.** 대상과 바깥을 그대로 누르고 입력할 수 있고, 바깥을 눌러도 닫히지 않는다.
 * - **포커스를 가져가지 않는다.** 열리거나 단계가 바뀌면 스크린 리더가 한 번 읽고, Tab으로 들어갈 수 있다. 모달 안의 요소를 가리키면 모달의 Tab 순서에 든다.
 * - **대상을 따라간다.** 보이지 않으면 열릴 때 보이는 곳으로 스크롤하고, 그 뒤에 가려지거나 사라지면 다시 보일 때까지 숨는다.
 *   대상이 모달이나 서브뷰, 배경이 있는 `ActionToast`에 덮여 있는 동안에도 숨는다.
 * - 모달 안의 요소를 가리킬 때는 모달 안에 그린다. 모달 밖의 알림 영역은 스크린 리더가 읽지 않는다.
 * - `Popover` 안의 요소를 가리킬 때는 그 `content` 안에 그린다. 밖에 그리면 말풍선을 누르는 것이 바깥을 누르는 것이 되어 팝오버가 닫힌다.
 * - 눌러서 여는 내용은 `Popover`, 짧은 힌트는 `Tooltip`을 쓴다.
 *
 * @example
 * ```tsx
 * <CoachMark
 *   open={step === 1}
 *   onOpenChange={stop}
 *   target={formatRef}
 *   step={1}
 *   stepCount={3}
 *   title="파일 형식"
 *   actions={<Button size="small" onClick={next}>다음</Button>}
 * >
 *   어디서나 열 수 있는 형식이에요.
 * </CoachMark>
 * ```
 */
export function CoachMark({ open, onOpenChange, target, placement = "bottom", step, stepCount, title, children, actions, className }: CoachMarkProps) {
  const [titleId, bodyId] = [useId(), useId()];
  const titleRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const element = useTarget(target);
  const isOpen = open && element !== null;

  const { refs, elements, floatingStyles, context, placed, parts, isPositioned } = useCoachPosition(element, { open: isOpen, placement });
  const { isWithin: hasFocus, focusHandlers } = useFocusWithin();
  const { isOut, isArriving } = useConcealment(element, { isOpen, placed, hasFocus });
  const isActive = isOpen && (!isOut || isArriving);

  const close = onOpenChange && (() => onOpenChange(false));
  const handleEscape = useBubbleFocus(elements.floating, { target: element, isActive, onEscape: close });
  const stepText = useStep(step, stepCount);
  const announcement = useAnnouncement({ isVisible: isOpen && !isOut && isPositioned, open: isOpen, target: element, title: titleRef, text: textRef, step: stepText?.spoken });

  const presence = usePresence(isOpen);
  const untilPlaced = useUntilPlaced(context);
  const naming = useNaming(title !== undefined, titleId);
  // 닫으면서 비우는 내용이 사라지는 말풍선에 비치지 않게 마지막 내용을 남긴다.
  const content = useLastOpenContent(isOpen)(() => (
    <CoachMarkContent title={title} step={stepText} actions={actions} onClose={close} ids={{ title: titleId, body: bodyId }} titleRef={titleRef} textRef={textRef} bodyRef={parts.body} isScrollable={Boolean(placed?.isScrollable)}>
      {children}
    </CoachMarkContent>
  ));
  return (
    <>
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
      {presence.isMounted && (
        <CoachMarkLayer
          isOpen={isOpen}
          isOut={isOut}
          isArriving={isArriving}
          handlers={{ ...focusHandlers, onKeyDown: handleEscape }}
          isInPanel={element !== null && isInFloatingPanel(element)}
          placed={placed}
          side={placed?.side ?? placement}
          parts={parts}
          floating={{ ref: refs.setFloating, element: refs.floating, style: floatingStyles }}
          presenceRef={presence.ref}
          untilPlaced={untilPlaced}
          naming={{ ...naming, "aria-describedby": bodyId }}
          className={className}
        >
          {content}
        </CoachMarkLayer>
      )}
    </>
  );
}
