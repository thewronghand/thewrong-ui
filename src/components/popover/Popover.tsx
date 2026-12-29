import {
  cloneElement,
  isValidElement,
  version,
  useState,
  type HTMLProps,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefCallback,
} from "react";
import {
  autoUpdate,
  flip,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useMergeRefs,
  useRole,
} from "@floating-ui/react";
import { motion, AnimatePresence, useIsPresent } from "motion/react";

import { FloatingPortal } from "@/components/_shared/floating-portal";
import { useThemedMotion } from "@/components/_shared/themed-motion";
import { openerPosition, sideOf } from "@/components/_shared/side";
import { slot } from "@/components/_shared/slot";
import { Splash } from "@/components/_shared/splash";
import { Button } from "@/components/button";
import { UnstyledButton } from "@/components/unstyled-button";
import { cn } from "@/lib/utils";

/** `trigger` 함수가 받는 props. 실제 버튼 요소에 모두 펼친다. */
export type PopoverTriggerProps = Record<string, unknown> & {
  ref: RefCallback<HTMLElement>;
};

/** 스스로 포커스를 받는 요소인지. 감싸면 탭 정지가 두 번 생기므로 그 요소를 트리거로 쓴다. */
function isInteractiveElement(
  node: ReactNode,
): node is ReactElement<HTMLProps<HTMLElement>> {
  if (!isValidElement<HTMLProps<HTMLElement>>(node)) return false;
  if (node.type === "a") return Boolean(node.props.href);
  return (
    node.type === "button" || node.type === Button || node.type === UnstyledButton
  );
}

/** React 19는 ref가 props에, 18은 요소에 있다. */
function getElementRef(node: ReactElement<HTMLProps<HTMLElement>>) {
  return Number.parseInt(version, 10) >= 19
    ? (node.props.ref as Ref<HTMLElement> | undefined)
    : (node as unknown as { ref?: Ref<HTMLElement> }).ref;
}

export interface PopoverProps {
  /**
   * 팝오버를 여는 트리거. 세 가지로 줄 수 있다.
   *
   * - `Button`·`UnstyledButton`·`<button>`·`<a href>`: 그 요소가 그대로 트리거가 된다. 감싸는 요소가 없다.
   * - 글자·아이콘 같은 비대화형 노드: 키보드로 누를 수 있는 `role="button"` 요소로 감싼다.
   * - 함수: 직접 만든 버튼 컴포넌트에 쓴다. 받은 props를 실제 버튼에 모두 펼치고 ref도 전달한다.
   *   `trigger={(props) => <MyButton {...props}>메뉴</MyButton>}`
   */
  trigger: ReactNode | ((props: PopoverTriggerProps) => ReactNode);
  /**
   * 팝오버 내용. 함수로 주면 `close` 콜백을 주입받아 내부에서 팝오버를 닫을 수 있다
   * (예: 메뉴 항목 클릭 후 닫기). ReactNode를 그대로 줘도 된다.
   */
  content: ReactNode | ((close: () => void) => ReactNode);
  /** 배치 방향. floating-ui 기반이라 공간 부족 시 자동 flip된다. @default "bottom" */
  placement?: "top" | "bottom" | "left" | "right";
  /** 지정하면 열림 상태를 제어한다. 생략하면 내부 상태를 사용한다. */
  open?: boolean;
  /** 제어하지 않을 때의 처음 열림 상태. @default false */
  defaultOpen?: boolean;
  /** 열림 상태가 바뀌어야 할 때 새 상태로 호출한다. */
  onOpenChange?: (open: boolean) => void;
  /**
   * 팝오버 카드(콘텐츠 박스)에 병합되는 클래스. 배경·패딩·폭 등을 덮을 때 쓴다.
   * `cn`(tailwind-merge)으로 병합된다. 위치를 잡는 바깥 wrapper(floating-ui 제어)에는 적용 안 됨.
   */
  className?: string;
}

interface PopoverCardProps {
  side: ReturnType<typeof sideOf>;
  className?: string;
  children: ReactNode;
}

/** 보이는 상자. 닫히는 동안에는 `AnimatePresence`가 바깥을 다시 그리지 않으므로 닫히는 중인지를 여기서 읽는다. */
function PopoverCard({ side, className, children }: PopoverCardProps) {
  const isPresent = useIsPresent();
  const { seconds } = useThemedMotion();
  return (
    <motion.div
      {...slot("popover", { side, closing: !isPresent })}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: seconds(0.15) }}
      className={cn(
        "bg-bg-surface text-fg-default rounded-surface shadow-tooltip border border-border-subtle p-4 min-w-60 max-w-[320px]",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

/**
 * Popover — `@floating-ui/react` 기반.
 *
 * - **클릭 토글** + 외부 클릭/ESC 자동 닫힘(useDismiss)
 * - **자동 flip / shift**: 공간 부족하면 반대편으로, viewport 경계로 clamp
 * - **스크롤/resize 자동 추적**(autoUpdate)
 * - **Portal 렌더**: 부모 overflow:hidden에 잘리지 않음
 *
 * 클릭으로 여닫는 자유 콘텐츠(헤더 드롭다운·메뉴)에 쓴다. 짧은 텍스트 힌트는 `Tooltip`,
 * 물음표 아이콘 도움말은 `InfoTooltip`을 쓸 것.
 *
 * @example
 * ```tsx
 * <Popover
 *   trigger={<Button variant="secondary">더보기</Button>}
 *   content={(close) => (
 *     <button onClick={() => { edit(); close(); }}>수정</button>
 *   )}
 * />
 * ```
 */
export function Popover({
  trigger,
  content,
  placement = "bottom",
  open,
  defaultOpen = false,
  onOpenChange,
  className,
}: PopoverProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;

  const handleOpenChange = (next: boolean) => {
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: handleOpenChange,
    placement,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(8),
      flip({ fallbackAxisSideDirection: "start" }),
      shift({ padding: 8 }),
      openerPosition,
    ],
  });

  const click = useClick(context);
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "dialog" });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  const close = () => handleOpenChange(false);

  const triggerElement =
    typeof trigger !== "function" && isInteractiveElement(trigger) ? trigger : null;
  const triggerRef = useMergeRefs([
    refs.setReference,
    triggerElement && getElementRef(triggerElement),
  ]);

  const renderTrigger = () => {
    if (typeof trigger === "function")
      return trigger({ ...getReferenceProps(), ref: refs.setReference });
    if (triggerElement)
      return cloneElement(triggerElement, {
        ...getReferenceProps(triggerElement.props),
        ref: triggerRef,
      });
    // 비대화형 노드는 스스로 포커스를 받지 못하므로 버튼 역할의 span으로 감싼다.
    // (useClick의 keyboardHandlers가 Enter/Space를 click으로 발화)
    return (
      <span
        ref={refs.setReference}
        tabIndex={0}
        role="button"
        {...getReferenceProps()}
        className="inline-flex cursor-pointer select-none"
      >
        {trigger}
      </span>
    );
  };

  return (
    <>
      {renderTrigger()}
      <FloatingPortal>
        <AnimatePresence>
          {isOpen && (
            // 바깥 div: floating-ui가 위치(position/transform) 담당.
            // 안쪽 motion.div: scale/opacity 애니메이션 담당.
            // 한 요소에 둘을 합치면 motion이 floating-ui의 transform을 덮어써 위치가 (0,0)으로 깨진다.
            <div
              ref={refs.setFloating}
              style={floatingStyles}
              {...getFloatingProps()}
              className="z-floating"
            >
              <Splash of="popover" side={sideOf(context.placement)} panel={refs.floating} isShown={isOpen} className="absolute -z-10" />
              <PopoverCard side={sideOf(context.placement)} className={className}>
                {typeof content === "function" ? content(close) : content}
              </PopoverCard>
            </div>
          )}
        </AnimatePresence>
      </FloatingPortal>
    </>
  );
}
