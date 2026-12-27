import {
  FloatingNode,
  FloatingTree,
  flip,
  offset,
  shift,
  useDismiss,
  useFloating,
  useFloatingNodeId,
  useFloatingTree,
  useInteractions,
  useMergeRefs,
  useRole,
} from "@floating-ui/react";
import { useEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

import type { RenderLink } from "@/components/_shared/render-link";
import { useControllable } from "@/components/_shared/use-controllable";
import { usePresence } from "@/components/_shared/use-presence";
import type { MenuEntry } from "@/components/menu";
import { MenuPanel, keepEscapeFromDialogs, menuMaxHeight, useMenuNavigation } from "@/components/menu/MenuPanel";
import { useMessages } from "@/locale/context";

const LONG_PRESS_MS = 500;
/** 길게 누르는 동안 이만큼(px) 움직이면 스크롤로 본다. */
const LONG_PRESS_TOLERANCE = 10;

export interface ContextMenuProps extends Omit<ComponentPropsWithoutRef<"div">, "onSelect"> {
  /** 오른쪽 클릭을 받을 영역. */
  children: ReactNode;
  /** `Menu`와 같은 항목 형식. */
  items: readonly MenuEntry[];
  /** 메뉴의 이름. @default "Context menu" */
  menuLabel?: string;
  onOpenChange?: (open: boolean) => void;
  /** 끄면 브라우저 기본 메뉴가 뜬다. @default false */
  disabled?: boolean;
  renderLink?: RenderLink;
}

function ContextMenuRoot({
  children,
  items,
  menuLabel,
  onOpenChange,
  disabled = false,
  renderLink,
  onContextMenu,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onTouchCancel,
  ...props
}: ContextMenuProps) {
  const messages = useMessages();
  const [isOpen, setIsOpen] = useControllable<boolean>(undefined, false, onOpenChange);
  const tree = useFloatingTree();
  const nodeId = useFloatingNodeId();
  const { refs, floatingStyles, context } = useFloating({
    nodeId,
    open: isOpen,
    onOpenChange: (nextOpen, event, reason) => {
      keepEscapeFromDialogs(event, reason);
      setIsOpen(nextOpen);
    },
    placement: "right-start",
    strategy: "fixed",
    transform: false,
    middleware: [offset({ mainAxis: 2, alignmentAxis: 2 }), flip({ padding: 8 }), shift({ padding: 8 }), menuMaxHeight],
  });
  const navigation = useMenuNavigation(context, items, false);
  const { getFloatingProps, getItemProps } = useInteractions([
    useRole(context, { role: "menu" }),
    // 메뉴는 눌린 좌표에 고정되므로 스크롤하면 닫는다.
    useDismiss(context, { bubbles: true, ancestorScroll: true }),
    ...navigation.interactions,
  ]);

  // 고른 동작이 모달을 열면 모달이 닫힐 때 돌아갈 자리다.
  const openerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!tree) return;
    const close = () => {
      openerRef.current?.focus({ preventScroll: true });
      setIsOpen(false);
    };
    tree.events.on("menu-close", close);
    return () => tree.events.off("menu-close", close);
  }, [tree, setIsOpen]);

  const openAt = (x: number, y: number) => {
    if (!isOpen) openerRef.current = document.activeElement as HTMLElement | null;
    refs.setPositionReference({
      getBoundingClientRect: () => ({ x, y, top: y, left: x, right: x, bottom: y, width: 0, height: 0 }),
    });
    navigation.setActiveIndex(null);
    setIsOpen(true);
  };

  // iOS Safari는 길게 눌러도 contextmenu를 보내지 않아 직접 잰다.
  const pressRef = useRef<{ timer: ReturnType<typeof setTimeout>; x: number; y: number } | null>(null);
  const cancelPress = () => {
    if (pressRef.current) clearTimeout(pressRef.current.timer);
    pressRef.current = null;
  };
  useEffect(() => cancelPress, []);

  const presence = usePresence(isOpen);
  const setFloating = useMergeRefs([refs.setFloating, presence.ref]);

  return (
    <FloatingNode id={nodeId}>
      <div
        {...props}
        onContextMenu={(event) => {
          onContextMenu?.(event);
          if (disabled || event.defaultPrevented) return;
          event.preventDefault();
          cancelPress();
          // 키보드(Shift+F10, 메뉴 키)로 열면 좌표가 없을 수 있어 포커스된 요소 아래에 연다.
          if (event.clientX === 0 && event.clientY === 0) {
            const box = (event.target as Element).getBoundingClientRect();
            openAt(box.left, box.bottom);
          } else {
            openAt(event.clientX, event.clientY);
          }
        }}
        onTouchStart={(event) => {
          onTouchStart?.(event);
          cancelPress();
          if (disabled || event.touches.length !== 1) return;
          const { clientX: x, clientY: y } = event.touches[0];
          pressRef.current = { x, y, timer: setTimeout(() => openAt(x, y), LONG_PRESS_MS) };
        }}
        onTouchMove={(event) => {
          onTouchMove?.(event);
          const press = pressRef.current;
          const touch = event.touches[0];
          if (press && Math.hypot(touch.clientX - press.x, touch.clientY - press.y) > LONG_PRESS_TOLERANCE) cancelPress();
        }}
        onTouchEnd={(event) => {
          onTouchEnd?.(event);
          cancelPress();
        }}
        onTouchCancel={(event) => {
          onTouchCancel?.(event);
          cancelPress();
        }}
      >
        {children}
      </div>
      {presence.isMounted && (
        <MenuPanel
          context={context}
          items={items}
          focusPanel
          isTrapLayer
          label={menuLabel ?? messages.contextMenu}
          navigation={navigation}
          getFloatingProps={getFloatingProps}
          getItemProps={getItemProps}
          floatingStyles={floatingStyles}
          setFloating={setFloating}
          renderLink={renderLink}
        />
      )}
    </FloatingNode>
  );
}

/**
 * 영역을 오른쪽 클릭하거나 길게 누르면 그 자리에 열리는 메뉴.
 *
 * - 눈에 보이지 않는 기능이라 발견하기 어렵다. 같은 동작을 `Menu`나 버튼으로도 할 수 있게 둔다.
 * - 키보드로 열려면 영역 안에 포커스를 받는 요소가 있어야 한다(Shift+F10, 메뉴 키).
 *
 * @example
 * ```tsx
 * <ContextMenu items={[{ label: "복사", shortcut: "mod+c", onSelect: copy }]}>
 *   <FileCard file={file} />
 * </ContextMenu>
 * ```
 */
export function ContextMenu(props: ContextMenuProps) {
  return (
    <FloatingTree>
      <ContextMenuRoot {...props} />
    </FloatingTree>
  );
}
