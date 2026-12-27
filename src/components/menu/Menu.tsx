import {
  FloatingNode,
  FloatingTree,
  autoUpdate,
  flip,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useFloatingNodeId,
  useFloatingTree,
  useInteractions,
  useMergeRefs,
  useRole,
  type Placement,
} from "@floating-ui/react";
import { cloneElement, useEffect, version, type HTMLProps, type ReactElement, type Ref } from "react";

import type { RenderLink } from "@/components/_shared/render-link";
import { useControllable } from "@/components/_shared/use-controllable";
import { usePresence } from "@/components/_shared/use-presence";

import { MenuPanel, keepEscapeFromDialogs, menuMaxHeight, useMenuNavigation } from "./MenuPanel";
import type { MenuEntry } from "./types";

export interface MenuProps {
  /** 메뉴를 여는 버튼. ref와 버튼 props를 받는 요소 하나여야 한다(`Button`, `IconButton`, `<button>`). */
  trigger: ReactElement;
  /** 항목·구분선·묶음 제목. */
  items: readonly MenuEntry[];
  /** 열림(제어). */
  open?: boolean;
  /** @default false */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 자리가 부족하면 반대쪽으로 뒤집는다. @default "bottom-start" */
  placement?: Placement;
  /** `href` 항목을 라우터 링크로 그린다. */
  renderLink?: RenderLink;
  /** 패널에 병합하는 클래스. */
  className?: string;
}

// React 19는 ref를 props로, 18은 요소의 ref로 들고 있다.
function getElementRef(element: ReactElement): Ref<HTMLElement> | undefined {
  return Number(version.split(".")[0]) >= 19
    ? (element.props as { ref?: Ref<HTMLElement> }).ref
    : (element as unknown as { ref?: Ref<HTMLElement> }).ref;
}

function MenuRoot({ trigger, items, open, defaultOpen = false, onOpenChange, placement = "bottom-start", renderLink, className }: MenuProps) {
  const [isOpen, setIsOpen] = useControllable(open, defaultOpen, onOpenChange);
  const tree = useFloatingTree();
  const nodeId = useFloatingNodeId();
  const { refs, floatingStyles, context } = useFloating({
    nodeId,
    open: isOpen,
    onOpenChange: (nextOpen, event, reason) => {
      keepEscapeFromDialogs(event, reason);
      setIsOpen(nextOpen);
    },
    placement,
    whileElementsMounted: autoUpdate,
    // 패널이 scale로 나타나므로 위치에는 transform을 쓰지 않는다.
    transform: false,
    middleware: [offset(4), flip({ padding: 8 }), shift({ padding: 8 }), menuMaxHeight],
  });
  const navigation = useMenuNavigation(context, items, false);
  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([
    useClick(context, { event: "mousedown" }),
    useRole(context, { role: "menu" }),
    useDismiss(context, { bubbles: true }),
    ...navigation.interactions,
  ]);

  useEffect(() => {
    if (!tree) return;
    const close = () => {
      // 고른 동작이 모달을 열면 모달은 이때의 포커스를 기억했다가 돌려준다. 사라질 메뉴 항목 대신 여는 버튼을 남긴다.
      (refs.domReference.current as HTMLElement | null)?.focus({ preventScroll: true });
      setIsOpen(false);
    };
    tree.events.on("menu-close", close);
    return () => tree.events.off("menu-close", close);
  }, [tree, refs, setIsOpen]);

  const presence = usePresence(isOpen);
  const triggerRef = useMergeRefs([refs.setReference, getElementRef(trigger)]);
  const setFloating = useMergeRefs([refs.setFloating, presence.ref]);
  return (
    <FloatingNode id={nodeId}>
      {cloneElement(trigger, {
        ...getReferenceProps(trigger.props as HTMLProps<Element>),
        ref: triggerRef,
      } as HTMLProps<HTMLElement>)}
      {presence.isMounted && (
        <MenuPanel
          context={context}
          items={items}
          navigation={navigation}
          getFloatingProps={getFloatingProps}
          getItemProps={getItemProps}
          floatingStyles={floatingStyles}
          setFloating={setFloating}
          renderLink={renderLink}
          className={className}
        />
      )}
    </FloatingNode>
  );
}

/**
 * 버튼을 누르면 열리는 동작 목록. 표 행의 더보기, 계정 메뉴에 쓴다.
 *
 * - 키보드: 트리거에서 Enter·Space·↓로 열고, ↑·↓·Home·End와 글자 입력으로 옮기고, →·←로 하위 메뉴를 여닫는다.
 * - 값을 고르는 것은 `Select`, 자유로운 내용을 담는 것은 `Popover`를 쓴다. 메뉴에는 입력칸을 넣지 않는다.
 * - 오른쪽 클릭으로 여는 것은 `ContextMenu`다. 항목 형식이 같다.
 * - 트리거에 `Tooltip`을 붙이려면 `Menu` 바깥을 감싼다.
 *
 * @example
 * ```tsx
 * <Menu
 *   trigger={<IconButton aria-label="더보기"><Ellipsis /></IconButton>}
 *   items={[
 *     { label: "이름 바꾸기", icon: <Pencil />, onSelect: rename },
 *     { type: "separator" },
 *     { label: "삭제", icon: <Trash2 />, isDanger: true, onSelect: remove },
 *   ]}
 * />
 * ```
 */
export function Menu(props: MenuProps) {
  return (
    <FloatingTree>
      <MenuRoot {...props} />
    </FloatingTree>
  );
}
